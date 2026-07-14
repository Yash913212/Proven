const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set');
  }
  return jwt.sign(
    { userId: user._id, userType: user.userType, email: user.email },
    secret,
    { expiresIn: '7d' }
  );
}

function getAdminCode() {
  return process.env.ADMIN_CODE || 'admin123';
}

async function registerUser(req, res, userType) {
  const { name, email, password, adminCode } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  if (userType === 'admin' && adminCode !== getAdminCode()) {
    return res.status(403).json({ message: 'Invalid admin code.' });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    userType,
  });

  return res.status(201).json({
    token: signToken(user),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
    },
  });
}

async function loginUser(req, res, userType) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase(), userType });
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  return res.json({
    token: signToken(user),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
    },
  });
}

router.post('/user/signup', (req, res) => registerUser(req, res, 'user').catch((error) => {
  console.error(error);
  res.status(500).json({ message: 'Signup failed. Please try again.' });
}));

router.post('/user/login', (req, res) => loginUser(req, res, 'user').catch((error) => {
  console.error(error);
  res.status(500).json({ message: 'Login failed. Please try again.' });
}));

router.post('/admin/signup', (req, res) => registerUser(req, res, 'admin').catch((error) => {
  console.error(error);
  res.status(500).json({ message: 'Admin signup failed. Please try again.' });
}));

router.post('/admin/login', (req, res) => loginUser(req, res, 'admin').catch((error) => {
  console.error(error);
  res.status(500).json({ message: 'Admin login failed. Please try again.' });
}));

module.exports = router;