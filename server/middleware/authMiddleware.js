import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { isDemoUserId, mockUsers } from '../utils/mockStore.js';

const JWT_SECRET = () => process.env.JWT_SECRET || 'linkedout_super_secret_jwt_key_2026_career_twin';

const resolveUserById = async (id) => {
  if (isDbConnected()) {
    if (isDemoUserId(id)) {
      return mockUsers.find((u) => u._id.toString() === id.toString()) || null;
    }
    try {
      const dbUser = await User.findById(id).select('-password');
      if (dbUser) return dbUser;
      return null;
    } catch {
      return null;
    }
  }
  return mockUsers.find((u) => u._id.toString() === id.toString()) || null;
};

export const protect = async (req, res, next) => {
  if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer')) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }

  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET());
    req.user = await resolveUserById(decoded.id);

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found or authorization revoked' });
    }

    return next();
  } catch (error) {
    console.error('Auth token verification error:', error.message);
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

export const optionalProtect = async (req, res, next) => {
  if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer')) {
    return next();
  }

  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET());
    req.user = await resolveUserById(decoded.id);
  } catch {
    req.user = null;
  }

  return next();
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user?.role || 'Guest'}' is not authorized to access this resource`
      });
    }
    return next();
  };
};
