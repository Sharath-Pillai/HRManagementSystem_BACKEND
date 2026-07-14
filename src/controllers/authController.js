import crypto from "crypto";
import { UserModel } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../services/emailService.js";
import {
  sendTokenResponse,
  generateAccessToken,
  verifyRefreshToken,
} from "../services/tokenService.js";

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (Super Admin creates accounts, or first-time setup)
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    return apiResponse.error(res, 409, "Email already in use.");
  }

  const verificationToken = crypto.randomBytes(32).toString("hex");
  const user = await UserModel.create({
    name,
    email,
    password,
    role: role || "employee",
    emailVerificationToken: verificationToken,
    emailVerificationExpire: Date.now() + 24 * 60 * 60 * 1000,
  });

  try {
    await sendVerificationEmail(user, verificationToken);
  } catch (err) {
    console.error("Email send failed:", err.message);
  }

  sendTokenResponse(user, 201, res);
});

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return apiResponse.error(res, 400, "Email and password are required.");
  }

  const user = await UserModel.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return apiResponse.error(res, 401, "Invalid email or password.");
  }

  if (user.status !== "active") {
    return apiResponse.error(
      res,
      403,
      "Your account has been suspended. Contact HR.",
    );
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
});

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  };
  res
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json({ success: true, message: "Logged out successfully." });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return apiResponse.error(res, 401, "No refresh token.");

  const decoded = verifyRefreshToken(token);
  const user = await UserModel.findById(decoded.id);
  if (!user) return apiResponse.error(res, 401, "User not found.");

  const accessToken = generateAccessToken(user._id);
  res
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 15 * 60 * 1000,
    })
    .json({ success: true, accessToken });
});

// @desc    Verify email
// @route   GET /api/auth/verify-email?token=xxx
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.query;
  const user = await UserModel.findOne({
    emailVerificationToken: token,
    emailVerificationExpire: { $gt: Date.now() },
  });

  if (!user)
    return apiResponse.error(
      res,
      400,
      "Invalid or expired verification token.",
    );

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  apiResponse.success(res, 200, "Email verified successfully.");
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await UserModel.findOne({ email });
  if (!user) return apiResponse.error(res, 404, "No user with that email.");

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save({ validateBeforeSave: false });

  try {
    await sendPasswordResetEmail(user, resetToken);
    apiResponse.success(res, 200, "Password reset email sent.");
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    apiResponse.error(res, 500, "Email could not be sent.");
  }
});

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const user = await UserModel.findOne({
    resetPasswordToken: token,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user)
    return apiResponse.error(res, 400, "Invalid or expired reset token.");

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  apiResponse.success(res, 200, "Password reset successfully. Please login.");
});

// @desc    Change password (authenticated)
// @route   POST /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await UserModel.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    return apiResponse.error(res, 400, "Current password is incorrect.");
  }

  user.password = newPassword;
  await user.save();
  apiResponse.success(res, 200, "Password changed successfully.");
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user._id).populate(
    "department",
    "name",
  );
  apiResponse.success(res, 200, "User profile fetched.", user);
});

export const authControllerFns = {
  register,
  login,
  logout,
  refreshToken,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
};
