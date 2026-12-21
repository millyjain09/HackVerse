import express from "express";
import { signup, login, logout, me, updateProfile, changePassword, respondJudgeInvitation, getJudgeInviteInfo, respondJudgeInviteByToken, githubCallback, googleCallback, resolveClientOrigin } from "../controllers/auth.controller.js";
import passport from "passport";
import {
  signupValidator,
  loginValidator,
  validate,
} from "../validators/auth.validator.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = express.Router();

// Signup & Login
router.post("/signup", signupValidator, validate, signup);
router.post("/login", loginValidator, validate, login);
router.post("/logout", logout);
router.get("/me", protect, me);
router.put("/profile", protect, updateProfile);
router.put("/password", protect, changePassword);
router.post("/judge-invitation/respond", protect, authorize("judge"), respondJudgeInvitation);
router.get("/judge-invite/info", getJudgeInviteInfo);
router.post("/judge-invite/respond-token", respondJudgeInviteByToken);

const rememberOAuthOrigin = (req, res, next) => {
  const origin = resolveClientOrigin(req);
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("oauth_client_origin", origin, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 5 * 60 * 1000,
  });
  next();
};

// Google OAuth
router.get(
  "/google",
  rememberOAuthOrigin,
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

router.get("/google/callback", (req, res, next) => {
  passport.authenticate("google", { session: false }, (err, user) => {
    if (err || !user) {
      const origin = resolveClientOrigin(req);
      res.clearCookie("oauth_client_origin");
      return res.redirect(`${origin}/login`);
    }
    req.user = user;
    return googleCallback(req, res, next);
  })(req, res, next);
});

// GitHub OAuth
router.get("/github", rememberOAuthOrigin, (req, res) => {
  const redirectUrl = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.GITHUB_CALLBACK_URL)}&scope=user:email`;
  res.redirect(redirectUrl);
});

router.get("/github/callback", githubCallback);

export default router;
