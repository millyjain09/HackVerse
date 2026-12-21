import User from "../models/User.js";
import { registerUser, loginUser, getCurrentUser, googleLogin } from "../services/auth.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import axios from "axios";
import crypto from "crypto";
import { getSmtpConfig, sendEmailWithFallback } from "../utils/mailer.js";

const ALLOWED_OAUTH_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
  ...(process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
    : []),
]);

export const resolveClientOrigin = (req) => {
  const candidates = [
    req.query?.origin,
    req.cookies?.oauth_client_origin,
    req.get?.("referer"),
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const origin = new URL(candidate).origin;
      if (ALLOWED_OAUTH_ORIGINS.has(origin)) return origin;
    } catch {
      // Ignore malformed origin or referer headers
    }
  }
  return process.env.CLIENT_URL || "http://localhost:5173";
};

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
  };
};

const getDashboardPathForRole = (role) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "judge") return "/judge/dashboard";
  return "/participant/dashboard";
};

/**
 * Register User
 * POST /api/auth/signup
 */
export const signup = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    return res
      .status(201)
      .json(new ApiResponse(201, "User registered successfully.", user));
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { token, user } = await loginUser(req.body);

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, "Login successful.", { ...user, token }));
  } catch (error) {
    next(error);
  }
};

export const googleCallback = async (req, res, next) => {
  try {
    const { token } = await googleLogin(req.user);

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const clientOrigin = resolveClientOrigin(req);
    res.clearCookie("oauth_client_origin", getCookieOptions());
    return res.redirect(`${clientOrigin}${getDashboardPathForRole(req.user.role)}#token=${encodeURIComponent(token)}`);
  } catch (error) {
    next(error);
  }
};

export const githubCallback = async (req, res, next) => {
  try {
    const { code } = req.query;
    const clientOrigin = resolveClientOrigin(req);

    if (!code) {
      res.clearCookie("oauth_client_origin");
      return res.redirect(`${clientOrigin}/login`);
    }

    // Step 1: Exchange code for access token
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_CALLBACK_URL,
      },
      { headers: { Accept: "application/json" } }
    );

    const { access_token, error, error_description } = tokenResponse.data;

    if (!access_token) {
      console.log("GitHub token exchange failed:", error, error_description);
      return res.status(401).json({
        success: false,
        error,
        error_description,
      });
    }

    // Step 2: Fetch GitHub profile
    const profileResponse = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `token ${access_token}` },
    });

    let email = profileResponse.data.email;

    // Step 3: Fetch email separately if not public
    if (!email) {
      const emailsResponse = await axios.get("https://api.github.com/user/emails", {
        headers: { Authorization: `token ${access_token}` },
      });
      const primaryEmail = emailsResponse.data.find((e) => e.primary && e.verified);
      email = primaryEmail?.email;
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "GitHub account has no public/verified email. Please add one to GitHub.",
      });
    }

    // Step 4: Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        fullName: profileResponse.data.name || profileResponse.data.login,
        email,
        provider: "github",
        githubId: String(profileResponse.data.id),
        avatar: profileResponse.data.avatar_url || "",
        isVerified: true,
      });
    }

    // Step 5: Reuse login token logic
    const { token } = await googleLogin(user);

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.clearCookie("oauth_client_origin", getCookieOptions());
    return res.redirect(`${clientOrigin}${getDashboardPathForRole(user.role)}#token=${encodeURIComponent(token)}`);
  } catch (error) {
    console.log("GitHub callback error:", error.response?.data || error.message);
    next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user._id);

    return res
      .status(200)
      .json(new ApiResponse(200, "User fetched successfully.", user));
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { fullName, college, course, location, skills } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (typeof fullName === "string" && fullName.trim()) user.fullName = fullName.trim();
    if (college !== undefined) user.college = college;
    if (course !== undefined) user.course = course;
    if (location !== undefined) user.location = location;
    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills.map((s) => String(s).trim()).filter(Boolean)
        : String(skills).split(",").map((s) => s.trim()).filter(Boolean);
    }

    await user.save();

    const updated = await getCurrentUser(user._id);
    return res
      .status(200)
      .json(new ApiResponse(200, "Profile updated successfully.", updated));
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Current and new password are required." });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "New password must be at least 8 characters." });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect." });
    }

    user.password = newPassword;
    await user.save();

    return res
      .status(200)
      .json(new ApiResponse(200, "Password updated successfully."));
  } catch (error) {
    next(error);
  }
};

export const respondJudgeInvitation = async (req, res, next) => {
  try {
    const { action } = req.body;
    if (!["accept", "decline"].includes(action)) {
      return res.status(400).json({ success: false, message: "Invalid action. Use 'accept' or 'decline'." });
    }

    const user = await User.findById(req.user._id);
    if (!user || user.role !== "judge") {
      return res.status(403).json({ success: false, message: "Only judges can respond to judge invitations." });
    }

    user.status = action === "accept" ? "approved" : "rejected";
    await user.save();

    const updated = await getCurrentUser(user._id);
    return res.status(200).json(
      new ApiResponse(
        200,
        action === "accept" ? "Judge invitation accepted." : "Judge invitation declined.",
        updated
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getJudgeInviteInfo = async (req, res, next) => {
  try {
    const token = typeof req.query?.token === "string" ? req.query.token.trim() : "";
    if (!token) {
      return res.status(400).json({ success: false, message: "Invitation token is required." });
    }
    const user = await User.findOne({ judgeInviteToken: token });
    if (!user || (user.judgeInviteExpires && user.judgeInviteExpires < new Date())) {
      return res.status(404).json({ success: false, message: "Invitation link is invalid or has expired." });
    }
    return res.status(200).json(
      new ApiResponse(200, "Invitation found.", {
        fullName: user.fullName,
        email: user.email,
        expertise: user.college || "Domain Specialist",
        status: user.status,
      })
    );
  } catch (error) {
    next(error);
  }
};

export const respondJudgeInviteByToken = async (req, res, next) => {
  try {
    const { token, action } = req.body;
    const cleanToken = typeof token === "string" ? token.trim() : "";
    if (!cleanToken || !["accept", "decline"].includes(action)) {
      return res.status(400).json({ success: false, message: "Valid token and action ('accept' or 'decline') are required." });
    }

    const user = await User.findOne({ judgeInviteToken: cleanToken });
    if (!user || (user.judgeInviteExpires && user.judgeInviteExpires < new Date())) {
      return res.status(404).json({ success: false, message: "Invitation link is invalid or has expired." });
    }

    if (action === "decline") {
      user.status = "rejected";
      user.judgeInviteToken = "";
      user.judgeInviteExpires = null;
      await user.save();
      return res.status(200).json(
        new ApiResponse(200, "Judge invitation declined.", { status: "rejected" })
      );
    }

    const tempPassword = `Hv@${crypto.randomBytes(4).toString("hex")}1!`;
    user.password = tempPassword;
    user.status = "approved";
    user.isVerified = true;
    user.judgeInviteToken = "";
    user.judgeInviteExpires = null;
    await user.save();

    const clientOrigin = (process.env.CLIENT_URL || req.get("origin") || "http://localhost:5173").replace(/\/$/, "");
    const loginUrl = `${clientOrigin}/login`;

    let emailSent = false;
    const smtp = getSmtpConfig();
    if (smtp) {
      try {
        await sendEmailWithFallback(smtp, {
          from: `"HackVerse" <${smtp.user}>`,
          replyTo: smtp.user,
          to: user.email,
          subject: "Your HackVerse Judge Portal Credentials",
          text: `Hello ${user.fullName},\n\nThank you for accepting the HackVerse Judge invitation!\n\nYour Judge Portal login credentials:\nEmail: ${user.email}\nTemporary Password: ${tempPassword}\nLogin URL: ${loginUrl}\n\nPlease log in and start evaluating submissions.`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 14px; color: #0e2342;">
              <h2 style="margin: 0 0 12px; font-size: 20px; color: #0e2342;">Welcome to the HackVerse Judging Panel!</h2>
              <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">
                Hello <strong>${user.fullName}</strong>, your judge account is now approved and active. Use the credentials below to log in:
              </p>
              <div style="background: #f1f5f9; border-radius: 10px; padding: 16px; margin: 16px 0; font-size: 14px;">
                <div style="margin-bottom: 8px;"><strong>Email:</strong> ${user.email}</div>
                <div><strong>Password:</strong> <code style="font-size: 15px; color: #1d4ed8; font-weight: 700;">${tempPassword}</code></div>
              </div>
              <a href="${loginUrl}" style="display: inline-block; background: #0e2342; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-weight: 700; font-size: 14px;">
                Login to Judge Portal
              </a>
            </div>
          `,
        });
        emailSent = true;
        console.log(`📧 Judge credentials email sent to ${user.email}`);
      } catch (mailError) {
        console.warn(`⚠️ Failed to email credentials to ${user.email}:`, mailError?.message);
      }
    }

    return res.status(200).json(
      new ApiResponse(200, "Invitation accepted! Your login credentials are ready.", {
        status: "approved",
        email: user.email,
        temporaryPassword: tempPassword,
        emailSent,
        loginUrl,
      })
    );
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie("token", getCookieOptions());

  return res
    .status(200)
    .json(new ApiResponse(200, "Logged out successfully."));
};
