import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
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

    const userRole = ['student', 'recruiter', 'admin'].includes(role) ? role : 'student';

    if (isDbConnected()) {
      const userExists = await User.findOne({ email: email.toLowerCase() });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: userRole
      });

      if (userRole === 'student') {
        await CareerTwin.create({
          userId: user._id,
          personal: {
            fullName: name,
            email
          }
        });
      }

      const token = generateToken(user._id);
      return res.status(201).json({ success: true, data: formatAuthResponse(user, token) });
    }

    // In-memory mock fallback
    const existsInMock = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existsInMock) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const newId = `user_${Date.now()}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: newId,
      name,
      email: email.toLowerCase(),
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
          fullName: name,
          email: email.toLowerCase(),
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

    if (isDbConnected()) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id);
        return res.json({ success: true, data: formatAuthResponse(user, token) });
      }
    }

    const mockUser = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!mockUser) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Seeded demo accounts don't store a hashed password; newly registered mock users do
    const isMatch = mockUser.password ? await bcrypt.compare(password, mockUser.password) : true;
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

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const userObj = req.user?.toObject ? req.user.toObject() : { ...req.user };
    delete userObj.password;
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
