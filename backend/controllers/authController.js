const crypto = require('crypto');
const User = require('../models/User');
const { generateToken, sanitizeUser } = require('../services/authService');

const userSignup = async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Role is strictly forced to USER on public signup
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'USER',
      phone: phone ? phone.trim() : '',
      address: address ? address.trim() : '',
    });

    const token = generateToken(user);
    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const userLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.role !== 'USER') {
      return res.status(403).json({
        message: 'This portal is for customers only. Please use the Admin Login page.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Admin email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    if (user.role !== 'ADMIN') {
      return res.status(403).json({
        message: 'Access denied. Administrator role is required for this portal.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Administrator authenticated.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name && name.trim().length >= 2) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (address !== undefined) user.address = address.trim();

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password.' });
      }
      const matches = await user.comparePassword(currentPassword);
      if (!matches) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters.' });
      }
      user.password = newPassword;
    }

    await user.save();
    res.json({
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email, portal = 'USER' } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const expectedRole = portal === 'ADMIN' ? 'ADMIN' : 'USER';
    const user = await User.findOne({ email: email.toLowerCase().trim(), role: expectedRole });

    if (!user) {
      return res.json({
        message: 'If a matching account exists, a password reset code has been generated.',
      });
    }

    const resetCode = crypto.randomInt(100000, 999999).toString();
    user.resetCode = resetCode;
    user.resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const payload = {
      message: 'Password reset code generated (valid for 15 minutes).',
    };

    if (process.env.NODE_ENV !== 'production') {
      payload.devResetCode = resetCode;
    }

    res.json(payload);
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, resetCode, newPassword, portal = 'USER' } = req.body;
    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({ message: 'Email, reset code, and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const expectedRole = portal === 'ADMIN' ? 'ADMIN' : 'USER';
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      role: expectedRole,
    }).select('+resetCode +resetCodeExpires +password');

    if (
      !user ||
      !user.resetCode ||
      user.resetCode !== resetCode.trim() ||
      !user.resetCodeExpires ||
      user.resetCodeExpires < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    user.password = newPassword;
    user.resetCode = undefined;
    user.resetCodeExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully. You may now log in.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  userSignup,
  userLogin,
  adminLogin,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
};
