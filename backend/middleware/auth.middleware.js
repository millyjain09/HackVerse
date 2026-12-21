import jwt from "jsonwebtoken";
import User from "../models/User.js";
import env from "../config/env.js";

export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    if (user.status === "suspended" || user.status === "rejected") {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended or rejected.",
      });
    }

    if (user.role === "judge" && user.status !== "approved") {
      const url = req.originalUrl || "";
      const isInviteSelfService =
        user.invitedByAdmin &&
        (url.startsWith("/api/auth/me") ||
          url.startsWith("/api/auth/logout") ||
          url.startsWith("/api/auth/judge-invitation/respond"));

      if (!isInviteSelfService) {
        return res.status(403).json({
          success: false,
          message: user.invitedByAdmin
            ? "Please accept your judge invitation first."
            : "Your account is awaiting admin approval.",
        });
      }
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};