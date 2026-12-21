import mongoose from 'mongoose';
import User from '../models/User.js';
import Team from '../models/Team.js';
import Hackathon from '../models/Hackathon.js';
import Otp from '../models/Otp.js';
import { parseTeamSizeBounds, evaluateTeamValidity } from '../utils/teamValidation.js';
import { getSmtpConfig, sendEmailWithFallback } from '../utils/mailer.js';

const OTP_TTL_SECONDS = 60;
const OTP_TTL_MS = OTP_TTL_SECONDS * 1000;

// 1. SEND / RESEND OTP ENDPOINT
export const sendOtp = async (req, res) => {
  try {
    const { email, hackathonId } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (
      existingUser &&
      req.user &&
      existingUser._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ error: "Cannot request OTP for another user's email." });
    }

    const checkUser = existingUser || req.user;
    if (
      checkUser &&
      Array.isArray(checkUser.registeredHackathons) &&
      hackathonId &&
      checkUser.registeredHackathons.includes(String(hackathonId))
    ) {
      return res.status(400).json({ error: 'This email is already registered for this specific hackathon.' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const smtp = getSmtpConfig();
    let emailSent = false;

    if (smtp) {
      const emailUser = smtp.user;
      const issuedAtLabel = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      const mailOptions = {
        from: `"HackVerse" <${emailUser}>`,
        replyTo: emailUser,
        to: normalizedEmail,
        subject: `HackVerse Verification Code [${issuedAtLabel}]`,
        text: `Your HackVerse verification code is: ${otpCode}\n\nIssued at: ${issuedAtLabel}\nThis code is valid for 1 minute (60 seconds). Do not share it with anyone.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; color: #0e2342;">
            <h2 style="margin: 0 0 12px; font-size: 20px; color: #0e2342;">Email Verification Code</h2>
            <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">
              Use the 6-digit code below to verify your email and complete your hackathon registration:
            </p>
            <div style="background: #f1f5f9; border-radius: 8px; padding: 16px; text-align: center; margin: 16px 0;">
              <span style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #1d4ed8; font-family: monospace;">${otpCode}</span>
            </div>
            <p style="margin: 12px 0 0; font-size: 12px; color: #64748b;">
              Issued at: ${issuedAtLabel}
            </p>
            <p style="margin: 8px 0 0; font-size: 13px; color: #dc2626; font-weight: 600;">
              This OTP is valid for 1 minute only.
            </p>
          </div>
        `,
      };

      try {
        const { info, host, port, elapsedMs } = await sendEmailWithFallback(smtp, mailOptions);
        if (Array.isArray(info?.rejected) && info.rejected.length > 0) {
          console.warn(`⚠️ OTP email rejected for ${normalizedEmail}:`, info.rejected);
          return res.status(502).json({
            error: `Email server rejected ${normalizedEmail}. Please check the email address and try again.`,
          });
        }
        emailSent = true;
        console.log(
          `📧 OTP email accepted by ${host}:${port} for ${normalizedEmail} in ${elapsedMs}ms (messageId: ${info?.messageId || 'n/a'})`
        );
      } catch (mailError) {
        console.error(
          `❌ SMTP delivery failed for ${normalizedEmail}:`,
          mailError?.code || '',
          mailError?.responseCode || '',
          mailError?.message
        );
        return res.status(502).json({
          error: 'Could not deliver OTP email right now. Please try again in a moment.',
        });
      }
    } else if (process.env.NODE_ENV === 'production') {
      console.error('❌ EMAIL_USER / EMAIL_PASS not configured in production.');
      return res.status(503).json({
        error: 'Email service is not configured. Please contact the administrator.',
      });
    } else {
      console.warn(`⚠️ SMTP not configured; OTP generated for ${normalizedEmail}: ${otpCode}`);
    }

    // Store OTP only after SMTP accepts delivery so the 60s timer starts accurately
    await Otp.findOneAndUpdate(
      { email: normalizedEmail },
      { otp: otpCode, createdAt: new Date() },
      { upsert: true, returnDocument: 'after' }
    );

    if (process.env.NODE_ENV !== 'production') {
      console.log(`🔐 [OTP DISPATCH] Active OTP for ${normalizedEmail}: ${otpCode} (valid for ${OTP_TTL_SECONDS}s)`);
    }

    res.status(200).json({
      message: emailSent
        ? `OTP sent to ${normalizedEmail}. Valid for 1 minute.`
        : `OTP generated for ${normalizedEmail}. Valid for 1 minute.`,
      emailSent,
      expiresInSeconds: OTP_TTL_SECONDS,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otpCode } : {}),
    });
  } catch (error) {
    console.error('❌ Error sending OTP:', error);
    res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
  }
};

// 2. COMPLETE REGISTRATION ENDPOINT
export const handleRegistration = async (req, res) => {
  try {
    const { hackathonId, hackathonName, registrationType, personalDetails, teamDetails, otp } = req.body;

    if (!['create', 'join'].includes(registrationType)) {
      return res.status(400).json({
        error: 'Individual registration is disabled. Please create a new team or join an existing team.',
      });
    }

    const normalizedEmail = typeof personalDetails?.email === 'string'
      ? personalDetails.email.trim().toLowerCase()
      : '';
    const normalizedOtp = typeof otp === 'string' ? otp.trim() : String(otp || '').trim();

    if (!normalizedEmail || !normalizedOtp) {
      return res.status(400).json({ error: 'Email and 6-digit verification OTP are required.' });
    }

    // Verify OTP existence, match, and exact 1-minute (60s) validity
    const otpRecord = await Otp.findOne({ email: normalizedEmail });

    if (!otpRecord) {
      console.warn(`⚠️ [OTP VERIFY] No OTP record found for ${normalizedEmail} (received "${normalizedOtp}")`);
      return res.status(400).json({ error: 'Verification code expired or not found. Please request a new OTP.' });
    }

    const elapsedMs = Date.now() - new Date(otpRecord.createdAt).getTime();
    if (elapsedMs > OTP_TTL_MS) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        error: 'Verification code has expired (valid for 1 minute). Please click Resend OTP.',
      });
    }

    if (otpRecord.otp !== normalizedOtp) {
      console.warn(
        `⚠️ [OTP VERIFY] Mismatch for ${normalizedEmail}: received "${normalizedOtp}", expected "${otpRecord.otp}"`
      );
      return res.status(400).json({
        error: 'Incorrect verification code. Please check the latest OTP email and try again.',
      });
    }

    // Always scope registration to authenticated user (prevents account takeover by email)
    const user = req.user ? await User.findById(req.user._id) : null;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    // Load hackathon to determine valid team size bounds
    let hackathon = null;
    let resolvedHackathonName = hackathonName || 'Hackathon';
    if (hackathonId && mongoose.Types.ObjectId.isValid(hackathonId)) {
      hackathon = await Hackathon.findById(hackathonId);
      if (hackathon) resolvedHackathonName = hackathon.name;
    }
    const { minSize, maxSize } = parseTeamSizeBounds(hackathon?.teamSize);

    // Validate team inputs before mutating user
    let targetTeam = null;
    if (registrationType === 'create') {
      if (!teamDetails?.teamName || !teamDetails.teamName.trim()) {
        return res.status(400).json({ error: 'Team name is required when creating a new team.' });
      }
    } else if (registrationType === 'join') {
      const code = typeof teamDetails?.inviteCode === 'string' ? teamDetails.inviteCode.trim().toUpperCase() : '';
      if (!code) {
        return res.status(400).json({ error: 'Please enter a valid team invite code.' });
      }
      targetTeam = await Team.findOne({ inviteCode: code });
      if (!targetTeam) {
        return res.status(404).json({ error: 'Invalid Invite Code. No matching team found.' });
      }
      if (hackathonId && targetTeam.hackathonId && String(targetTeam.hackathonId) !== String(hackathonId)) {
        return res.status(400).json({ error: 'This invite code belongs to a different hackathon.' });
      }
      const effectiveMax = targetTeam.maxSize || maxSize;
      const alreadyMember = targetTeam.members.some((m) => m.toString() === user._id.toString());
      if (!alreadyMember && targetTeam.members.length >= effectiveMax) {
        return res.status(400).json({ error: `This team is already full (max ${effectiveMax} members).` });
      }
    }

    // Update profile & mark email verified via OTP (never overwrite account email to another user's email)
    if (personalDetails?.name) user.fullName = personalDetails.name;
    if (personalDetails?.college) user.college = personalDetails.college;
    if (personalDetails?.course) user.course = personalDetails.course;
    if (personalDetails?.location) user.location = personalDetails.location;
    user.participationType = registrationType === 'create' ? 'LEADER' : 'MEMBER';
    user.isVerified = true;

    if (teamDetails?.skills) {
      user.skills = String(teamDetails.skills).split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (!user.registeredHackathons) user.registeredHackathons = [];
    if (hackathonId && !user.registeredHackathons.includes(String(hackathonId))) {
      user.registeredHackathons.push(String(hackathonId));
    }

    // Handle Team Creation or Joining
    let assignedTeam = null;

    if (registrationType === 'create') {
      let inviteCode = (teamDetails?.inviteCode || '').trim().toUpperCase();
      if (!inviteCode || (await Team.exists({ inviteCode }))) {
        inviteCode = 'CW' + Math.floor(1000 + Math.random() * 9000);
      }
      const newTeam = new Team({
        name: teamDetails.teamName.trim(),
        inviteCode,
        hackathonId: String(hackathonId || hackathon?._id || ''),
        hackathonName: resolvedHackathonName,
        leader: user._id,
        members: [user._id],
        minSize,
        maxSize,
        status: 'Forming',
      });
      await newTeam.save();
      assignedTeam = newTeam;
    } else if (registrationType === 'join' && targetTeam) {
      const alreadyMember = targetTeam.members.some((m) => m.toString() === user._id.toString());
      if (!alreadyMember) {
        targetTeam.members.push(user._id);
      }
      targetTeam.minSize = targetTeam.minSize || minSize;
      targetTeam.maxSize = targetTeam.maxSize || maxSize;
      targetTeam.status = targetTeam.members.length >= targetTeam.maxSize ? 'Complete' : 'Forming';
      await targetTeam.save();
      assignedTeam = targetTeam;
    }

    if (assignedTeam) {
      if (!user.teams) user.teams = [];
      if (!user.teams.some((tId) => tId.toString() === assignedTeam._id.toString())) {
        user.teams.push(assignedTeam._id);
      }
    }

    await user.save();

    if (hackathonId && /^[0-9a-fA-F]{24}$/.test(hackathonId)) {
      await Hackathon.findByIdAndUpdate(hackathonId, { $inc: { participants: 1 } }).catch(() => {});
    }

    // Clean up OTP
    await Otp.deleteOne({ email: normalizedEmail });

    const populatedTeam = assignedTeam
      ? await Team.findById(assignedTeam._id).populate(
          'members',
          'fullName email college participationType skills isVerified'
        )
      : null;

    const validation = populatedTeam ? evaluateTeamValidity(populatedTeam, hackathon) : null;

    res.status(201).json({
      message: 'Registration successful!',
      user,
      team: populatedTeam ? { ...populatedTeam.toObject(), validation } : null,
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Server error during registration.' });
  }
};
