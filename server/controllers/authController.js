import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import CareerTwin from '../models/CareerTwin.js';
import { isDbConnected } from '../config/db.js';
import { mockUsers, mockCareerTwins } from '../utils/mockStore.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'linkedout_super_secret_jwt_key_2026_career_twin', {
    expiresIn: '30d'
  });
};

const formatAuthResponse = (user, token) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  company: user.company || '',
  avatar: user.avatar || '',
  token
});

// @desc    Register a new user & initialize CareerTwin profile for students
// @route   POST /api/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, company } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const userRole = ['student', 'recruiter'].includes(role) ? role : 'student';

    if (isDbConnected()) {
      const userExists = await User.findOne({ email: email.toLowerCase().trim() });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists' });
      }

      const user = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: userRole
      });

      if (userRole === 'student') {
        await CareerTwin.create({
          userId: user._id,
          personal: {
            fullName: name.trim(),
            email: email.toLowerCase().trim()
          }
        });
      }

      const token = generateToken(user._id);
      return res.status(201).json({ success: true, data: formatAuthResponse(user, token) });
    }

    const existsInMock = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (existsInMock) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const newId = `user_${Date.now()}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: newId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: userRole,
      company: company || '',
      avatar: '',
      createdAt: new Date()
    };
    mockUsers.push(user);

    if (userRole === 'student') {
      mockCareerTwins.push({
        _id: `ct_${Date.now()}`,
        userId: newId,
        personal: {
          fullName: name.trim(),
          email: email.toLowerCase().trim(),
          headline: '',
          bio: '',
          phone: '',
          location: '',
          linkedIn: '',
          github: '',
          portfolio: ''
        },
        education: [],
        skills: [],
        projects: [],
        experience: [],
        certifications: [],
        preferences: {
          targetRoles: [],
          preferredLocations: [],
          jobTypes: ['Remote', 'Hybrid'],
          expectedSalary: '',
          noticePeriod: 'Immediate'
        },
        resumeSettings: {
          preferredTemplate: 'modern',
          customSummary: '',
          achievements: []
        },
        profileCompletion: 0
      });
    }

    const token = generateToken(user._id);
    return res.status(201).json({ success: true, data: formatAuthResponse(user, token) });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id);
        return res.json({ success: true, data: formatAuthResponse(user, token) });
      }
      if (user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }
    }

    const mockUser = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!mockUser) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Seeded mock accounts default to 'password123' (matching seedDatabase.js) unless changed
    const isMatch = mockUser.password
      ? await bcrypt.compare(password, mockUser.password)
      : password === 'password123';

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(mockUser._id);
    return res.json({ success: true, data: formatAuthResponse(mockUser, token) });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server error during login' });
  }
};

// @desc    Request password recovery code
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide your registered email address' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const resetCode = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    if (isDbConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user) {
        user.resetPasswordToken = resetCode;
        user.resetPasswordExpires = expiresAt;
        await user.save({ validateBeforeSave: false });
        return res.json({
          success: true,
          message: 'Password recovery code generated (valid for 15 minutes).',
          data: { email: normalizedEmail, resetCode, expiresAt }
        });
      }
    }

    const mockUser = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!mockUser) {
      return res.status(404).json({ success: false, message: 'No account found with that email address' });
    }

    mockUser.resetPasswordToken = resetCode;
    mockUser.resetPasswordExpires = expiresAt;

    return res.json({
      success: true,
      message: 'Password recovery code generated (valid for 15 minutes).',
      data: { email: normalizedEmail, resetCode, expiresAt }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to initiate password reset' });
  }
};

// @desc    Reset password using recovery code
// @route   POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;
    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, recovery code, and new password are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const now = new Date();

    if (isDbConnected()) {
      const user = await User.findOne({
        email: normalizedEmail,
        resetPasswordToken: String(resetCode).trim(),
        resetPasswordExpires: { $gt: now }
      });
      if (user) {
        user.password = newPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();
        return res.json({ success: true, message: 'Password updated successfully. You can now sign in.' });
      }
    }

    const mockUser = mockUsers.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail &&
        u.resetPasswordToken === String(resetCode).trim() &&
        u.resetPasswordExpires &&
        new Date(u.resetPasswordExpires) > now
    );

    if (!mockUser) {
      return res.status(400).json({ success: false, message: 'Invalid or expired recovery code' });
    }

    mockUser.password = await bcrypt.hash(newPassword, 10);
    mockUser.resetPasswordToken = null;
    mockUser.resetPasswordExpires = null;

    return res.json({ success: true, message: 'Password updated successfully. You can now sign in.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to reset password' });
  }
};

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const userObj = req.user?.toObject ? req.user.toObject() : { ...req.user };
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordExpires;
    return res.json({ success: true, data: userObj });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Quick demo auto-login for testing & semester presentations
// @route   POST /api/auth/demo
export const demoLogin = async (req, res) => {
  try {
    const role = req.body.role || 'student';
    const fallbackDemo = mockUsers.find((u) => u.role === role) || mockUsers[0];
    let demoUser = fallbackDemo;

    if (isDbConnected()) {
      const dbDemo = await User.findOne({ email: fallbackDemo.email.toLowerCase() }).select('-password');
      if (dbDemo) {
        demoUser = dbDemo;
      }
    }

    const token = generateToken(demoUser._id);

    return res.json({
      success: true,
      data: formatAuthResponse(demoUser, token)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
