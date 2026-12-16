import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validators/authValidator.js";
import User from "../models/User.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import crypto from "crypto";
import OTP from "../models/OTP.js";
import { sendEmail } from "../utils/sendEmail.js";
import { getDetails } from "../utils/getHtmlForEmails.js";
import { getVerifyLink } from "../utils/getVerifyLinkRoute.js";

export const registerUser = async (req, res) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const now = new Date();

    const nextReset = new Date(now);
    nextReset.setMonth(nextReset.getMonth() + 1);

    const { username, email, password, confirmPassword } = result.data;

    const isEmailExist = await User.findOne({ email });

    if (isEmailExist) {
      return res.status(400).send({
        success: false,
        message: "Email already Exists",
      });
    }

    const isUsernameExist = await User.findOne({ username });

    if (isUsernameExist) {
      return res.status(400).send({
        success: false,
        message: "Username already Exists",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).send({
        success: false,
        message: "Password and ConfirmPassword must be Same",
      });
    }

    const hashedPassword = await argon2.hash(password);

    const { referralCode } = req.query;

    let referredBy = null;

    if (referralCode) {
      const username = referralCode.slice(15).replaceAll("%20", " ");

      const referredUser = await User.findOne({ username });

      if (!referredUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid referral code",
        });
      }

      referredBy = referredUser.username;
    }

    let userRefferalCode = nanoid(15);
    userRefferalCode += username;
    let finalUserRefferalCode = userRefferalCode.replaceAll(" ", "%20");
    console.log(finalUserRefferalCode);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      subscription: {
        plan: "BASIC",
        startDate: now,
        endDate: nextReset,
      },
      usage: {
        lastResetAt: now,
      },
      referralCode: finalUserRefferalCode,
      referredBy,
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashedOtp = await argon2.hash(otp);

    const verifyLink = `${process.env.BASE_URL}/auth/verifyEmail?email=${encodeURIComponent(email)}&token=${otp}`;

    await OTP.findOneAndDelete({
      email,
      type: "EMAIL_VERIFICATION",
    });

    await OTP.create({
      email,
      otp: hashedOtp,
      type: "EMAIL_VERIFICATION",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const html = `
  <h2>Email Verification</h2>

  <p>Hello ${username},</p>

  <p>Your verification code is:</p>

  <h1>${otp}</h1>

  <p>This OTP will expire in 5 minutes.</p>

  <p>Or click the link below:</p>

  <a href="${verifyLink}">
    Verify Email
  </a>

  <p>If you didn't create this account, you can ignore this email.</p>
`;

    await sendEmail(email, "Email Verification", html);

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Internal Server Error!");
  }
};

export const loginUser = async (req, res) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const { username, email, password } = result.data;

    const user = await User.findOne(email ? { email } : { username }).select(
      "+password",
    );

    if (!user)
      return res.status(400).send({
        success: false,
        message: "Invalid email or Password",
      });

    if (!user.isEmailVerified) {
      return res.status(400).send({
        success: false,
        message: "Verify Your Email Before Login",
      });
    }

    const isMatched = await argon2.verify(user.password, password);

    if (!isMatched)
      return res.status(400).send({
        success: false,
        message: "Invalid email or Password",
      });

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

    return res.status(200).send({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
      message: "Login successful!",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Internal Server Error!");
  }
};

export const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies.refresh_token;

    console.log("Cookie Refresh Token:", refreshToken);

    if (refreshToken) {
      await User.findOneAndUpdate(
        { refreshToken },
        { $unset: { refreshToken: 1 } },
      );
    }

    res.clearCookie("access_token", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });
    res.clearCookie("refresh_token", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });

    return res.status(200).send({
      success: true,
      message: "User logged Out successFully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const verifyRefreshToken = async (req, res) => {
  try {
    const refresh_token = req.cookies.refresh_token;

    //if not refresh token then

    if (!refresh_token) {
      return res.status(401).json({ message: "No Refresh Token" });
    }

    //if have refresh token then
    //decoding it

    let decodedRefreshToken = jwt.verify(
      refresh_token,
      process.env.JWT_REFRESH_SECRET,
    );

    //if correct then check database refresh token

    const user = await User.findOne({
      _id: decodedRefreshToken.userId,
    });

    ///if no user found then

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    //if found and both not same

    if (!user.refreshToken || user.refreshToken !== refresh_token)
      return res.status(401).send({
        success: false,
        message: "Invalid refresh Token",
      });

    //if same generate new access token

    const new_access_token = jwt.sign(
      {
        userId: decodedRefreshToken.userId,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    //generating new refresh token

    const new_refresh_token = jwt.sign(
      {
        userId: decodedRefreshToken.userId,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: "30d",
      },
    );

    //saving new refresh token in db

    user.refreshToken = new_refresh_token;
    await user.save();

    //saving new access token in cookies

    res.cookie("access_token", new_access_token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    //saving new Refresh token in cookies

    res.cookie("refresh_token", new_refresh_token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
    });
  } catch (error) {
    return res.status(403).json({ message: "Invalid refresh token" });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const email = req.query.email || req.body.email;
    const token = req.query.token || req.body.token;

    if (!email || !token) {
      return res.status(400).json({
        success: false,
        message: "Email and token are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email already verified",
      });
    }

    const otp = await OTP.findOne({ email, type: "EMAIL_VERIFICATION" });

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or invalid",
      });
    }

    if (otp.expiresAt < new Date()) {
      await OTP.findOneAndDelete({ email, type: "EMAIL_VERIFICATION" });

      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    const isMatched = await argon2.verify(otp.otp, token);

    if (!isMatched) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    user.isEmailVerified = true;
    await user.save();

    if (user.referredBy) {
      await User.findOneAndUpdate(
        { username: user.referredBy },
        {
          $inc: {
            referralPoints: 100,
          },
        },
      );
    }

    await OTP.findOneAndDelete({ email, type: "EMAIL_VERIFICATION" });

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const sendValidEmail = async (req, res) => {
  try {
    const { email, type } = req.body;

    if (!email || !type) {
      return res.status(400).json({
        success: false,
        message: "Email and type are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).send({
        success: false,
        message: "Email not registered. Register it first",
      });
    }

    if (type === "EMAIL_VERIFICATION" && user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email already verified",
      });
    }

    if (type === "RESET_PASSWORD" && !user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email first",
      });
    }

    await OTP.findOneAndDelete({
      email,
      type,
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashedOtp = await argon2.hash(otp);

    await OTP.create({
      email,
      otp: hashedOtp,
      type,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const verifyLink = getVerifyLink(type, email, otp);

    const { html, subject } = getDetails(type, otp, user.username, verifyLink);

    await sendEmail(email, subject, html);

    return res.status(200).send({
      success: true,
      message: "sent email successfully!",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const result = resetPasswordSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const { email, token, password, confirmPassword } = result.data;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email verification required",
      });
    }

    const otpDoc = await OTP.findOne({
      email,
      type: "RESET_PASSWORD",
    });

    if (!otpDoc) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or invalid",
      });
    }

    if (otpDoc.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpDoc._id });

      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    const isValid = await argon2.verify(otpDoc.otp, token);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const hashedPassword = await argon2.hash(password);

    user.password = hashedPassword;
    await user.save();

    await OTP.deleteOne({ _id: otpDoc._id });

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user).select(
      "-password -refreshToken",
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
