import { nanoid } from "nanoid";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import google from "../config/googleOAuth.js";
import { generateState, generateCodeVerifier } from "arctic";

const oauthCookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  path: "/auth/google",
  maxAge: 10 * 60 * 1000,
};

const clearOAuthCookies = (res) => {
  const options = {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/auth/google",
  };

  res.clearCookie("google_oauth_state", options);
  res.clearCookie("google_code_verifier", options);
  res.clearCookie("google_referral_code", options);
};

export const googleAuth = async (req, res) => {
  try {
    const state = generateState();
    const codeVerifier = generateCodeVerifier();

    const referralCode = req.query.referralCode;

    const scopes = ["openid", "profile", "email"];

    const url = google.createAuthorizationURL(state, codeVerifier, scopes);

    res.cookie("google_oauth_state", state, oauthCookieOptions);

    res.cookie("google_code_verifier", codeVerifier, oauthCookieOptions);

    if (referralCode) {
      res.cookie("google_referral_code", referralCode, oauthCookieOptions);
    } else {
      res.clearCookie("google_referral_code", {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/auth/google",
      });
    }

    return res.redirect(url.toString());
  } catch (error) {
    console.error("Google OAuth initiation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start Google authentication",
    });
  }
};

export const googleCallback = async (req, res) => {
  try {
    const { code, state } = req.query;

    const storedState = req.cookies.google_oauth_state;
    const codeVerifier = req.cookies.google_code_verifier;
    const referralCode = req.cookies.google_referral_code;

    if (
      !code ||
      !state ||
      !storedState ||
      !codeVerifier ||
      state !== storedState
    ) {
      clearOAuthCookies(res);

      return res.status(400).json({
        success: false,
        message: "Invalid OAuth request",
      });
    }

    const tokens = await google.validateAuthorizationCode(code, codeVerifier);

    const accessToken = tokens.accessToken();

    const googleResponse = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    if (!googleResponse.ok) {
      throw new Error("Unable to fetch Google profile");
    }

    const googleUser = await googleResponse.json();

    const { sub: googleId, email, email_verified, name } = googleUser;

    if (!googleId || !email || email_verified !== true) {
      clearOAuthCookies(res);

      return res.status(401).json({
        success: false,
        message: "Google email verification failed",
      });
    }

    let user = await User.findOne({ googleId });

    if (!user) {
      const existingEmail = await User.findOne({ email });

      if (existingEmail) {
        clearOAuthCookies(res);

        const errorUrl = new URL("/auth", process.env.FRONTEND_URL);

        errorUrl.searchParams.set(
          "error",
          "Email already registered. Please login using your existing login method.",
        );

        return res.redirect(errorUrl.toString());
      }

      let referredBy = null;

      if (referralCode) {
        const referrer = await User.findOne({
          referralCode,
        });

        if (!referrer) {
          clearOAuthCookies(res);

          return res.status(400).json({
            success: false,
            message: "Invalid referral code",
          });
        }

        referredBy = referrer.username;
      }

      const baseUsername =
        (name || email.split("@")[0])
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "")
          .slice(0, 20) || "user";

      let username = baseUsername;

      if (await User.exists({ username })) {
        username = `${baseUsername}_${nanoid(6)}`;

        while (await User.exists({ username })) {
          username = `${baseUsername}_${nanoid(6)}`;
        }
      }

      const now = new Date();

      const nextReset = new Date(now);
      nextReset.setMonth(nextReset.getMonth() + 1);

      user = await User.create({
        username,
        email,
        googleId,
        password: null,
        isEmailVerified: true,
        referralCode: `${nanoid(15)}${username}`,
        referredBy,
        subscription: {
          plan: "BASIC",
          startDate: now,
          endDate: nextReset,
        },
        usage: {
          lastResetAt: now,
        },
      });

      if (referredBy) {
        await User.findOneAndUpdate(
          { username: referredBy },
          {
            $inc: {
              referralPoints: 100,
            },
          },
        );
      }
    }

    const access_token = jwt.sign(
      {
        userId: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    const refresh_token = jwt.sign(
      {
        userId: user._id,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: "30d",
      },
    );

    user.refreshToken = refresh_token;
    await user.save();

    res.cookie("access_token", access_token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refresh_token", refresh_token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    clearOAuthCookies(res);

    return res.redirect(process.env.FRONTEND_URL);
  } catch (error) {
    console.error("Google Callback Error:", error);

    clearOAuthCookies(res);

    return res.status(500).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};
