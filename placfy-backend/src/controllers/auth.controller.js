import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Otp } from "../models/otp.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  generateOtp,
  hashOtp,
  compareOtp,
  otpExpiresAt,
} from "../utils/otp.js";
import { sendEmail } from "../utils/email.js";
import { ALL_ROLES } from "../constants/roles.js";
const User = require("../models/userModel");
const { generateToken } = require("../../../src/utils/jwt");

const signJwt = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

const basicUserPick = (u) => ({
  id: u._id,
  firstName: u.firstName,
  lastName: u.lastName,
  contact: u.contact,
  email: u.email,
  role: u.role,
  isVerified: u.isVerified,
});

/**
 * -----------------
 * SIGNUP
 * -----------------
 */

// POST /api/v1/auth/signup/start
export const signupStart = asyncHandler(async (req, res) => {
  const { firstName, lastName, contact, email, role, password, confirmPassword } = req.body;

  if (!firstName || !lastName || !contact || !email || !role || !password || !confirmPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  if (!ALL_ROLES.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  let user = await User.findOne({ email });

  if (user && user.isVerified) {
    return res.status(409).json({ message: "Account already exists" });
  }

  // create or reuse pending user
  if (!user) {
    user = new User({ firstName, lastName, contact, email, role, passwordHash: "" });
  }

  await user.setPassword(password);
  user.isVerified = false;
  await user.save();

  // create OTP
  const code = generateOtp(6);
  const codeHash = await hashOtp(code);

  await Otp.deleteMany({ email, type: "signup" });
  await Otp.create({
    email,
    type: "signup",
    codeHash,
    expiresAt: otpExpiresAt(10),
  });

  await sendEmail({
    to: email,
    subject: `${env.APP_NAME} – Verify your email`,
    html: `<p>Your verification code is <b>${code}</b>. It expires in 10 minutes.</p>`,
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
  });

  return res.json({ message: "Signup initiated. OTP sent to email." });
});

// POST /api/v1/auth/signup/verify
export const signupVerify = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: "Email and OTP required" });

  const record = await Otp.findOne({ email, type: "signup" });
  if (!record) return res.status(400).json({ message: "OTP not found. Start signup again." });
  if (record.expiresAt < new Date()) return res.status(400).json({ message: "OTP expired" });

  const ok = await compareOtp(otp, record.codeHash);
  if (!ok) return res.status(400).json({ message: "Invalid OTP" });

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  user.isVerified = true;
  await user.save();

  await Otp.deleteMany({ email, type: "signup" });

  const token = signJwt(user);
  return res.json({ token, user: basicUserPick(user) });
});

//login


// POST /api/v1/auth/login
export const loginPassword = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });

  const user = await User.findOne({ email });
  if (!user || !user.isVerified) return res.status(400).json({ message: "Invalid credentials" });

  const match = await user.validatePassword(password);
  if (!match) return res.status(400).json({ message: "Invalid credentials" });

  if (role && role !== user.role) {
    return res.status(403).json({ message: `Role mismatch. Your role is ${user.role}.` });
  }

  const token = signJwt(user);
  return res.json({ token, user: basicUserPick(user) });
});

// POST /api/v1/auth/login/otp/start
export const loginOtpStart = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email required" });

  const user = await User.findOne({ email });
  if (!user || !user.isVerified) return res.status(400).json({ message: "Account not found" });

  const code = generateOtp(6);
  const codeHash = await hashOtp(code);

  await Otp.deleteMany({ email, type: "login" });
  await Otp.create({ email, type: "login", codeHash, expiresAt: otpExpiresAt(10) });

  await sendEmail({
    to: email,
    subject: `${env.APP_NAME} – Login code`,
    html: `<p>Your login code is <b>${code}</b>. It expires in 10 minutes.</p>`,
  });

  return res.json({ message: "Login OTP sent" });
});

// POST /api/v1/auth/login/otp/verify
export const loginOtpVerify = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: "Email and OTP required" });

  const record = await Otp.findOne({ email, type: "login" });
  if (!record) return res.status(400).json({ message: "OTP not found" });
  if (record.expiresAt < new Date()) return res.status(400).json({ message: "OTP expired" });

  const ok = await compareOtp(otp, record.codeHash);
  if (!ok) return res.status(400).json({ message: "Invalid OTP" });

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  await Otp.deleteMany({ email, type: "login" });

  const token = signJwt(user);
  return res.json({ token, user: basicUserPick(user) });
});


// password

// POST /api/v1/auth/forgot/start
export const forgotStart = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email required" });

  const user = await User.findOne({ email });
  if (!user || !user.isVerified) return res.status(400).json({ message: "Account not found" });

  const code = generateOtp(6);
  const codeHash = await hashOtp(code);

  await Otp.deleteMany({ email, type: "reset" });
  await Otp.create({ email, type: "reset", codeHash, expiresAt: otpExpiresAt(10) });

  await sendEmail({
    to: email,
    subject: `${env.APP_NAME} – Reset password`,
    html: `<p>Your reset code is <b>${code}</b>. It expires in 10 minutes.</p>`,
    text: `Your reset code is ${code}. It expires in 10 minutes.`,
  });

  return res.json({ message: "Reset OTP sent" });
});

// POST /api/v1/auth/forgot/verify
export const forgotVerify = asyncHandler(async (req, res) => {
  const { email, otp, newPassword, confirmPassword } = req.body;
  if (!email || !otp || !newPassword || !confirmPassword)
    return res.status(400).json({ message: "All fields required" });

  if (newPassword !== confirmPassword)
    return res.status(400).json({ message: "Passwords do not match" });

  const record = await Otp.findOne({ email, type: "reset" });
  if (!record) return res.status(400).json({ message: "OTP not found" });
  if (record.expiresAt < new Date()) return res.status(400).json({ message: "OTP expired" });

  const ok = await compareOtp(otp, record.codeHash);
  if (!ok) return res.status(400).json({ message: "Invalid OTP" });

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  await user.setPassword(newPassword);
  await user.save();

  await Otp.deleteMany({ email, type: "reset" });

  return res.json({ message: "Password reset successful" });
});
