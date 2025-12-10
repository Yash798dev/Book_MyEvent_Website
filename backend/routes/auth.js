// routes/auth.js  (or wherever you keep your auth routes)
const express = require("express");
const { registerUser, loginUser } = require("../handlers/auth-handler"); // keep if used
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const User = require('../db/users');
const router = express.Router();
const mongoose = require('mongoose');
const { verifyToken, isAdmin, authenticate } = require("../middleware/auth-middleware");
const bodyParser = require('body-parser');
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require('uuid');
const { OAuth2Client } = require('google-auth-library');
const passport = require('passport');
const crypto = require('crypto');

require('dotenv').config(); // load .env into process.env

// ----------------------------
// Config / secrets (use env or fallback to provided values)
// ----------------------------
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ;
const PROCESS_SECRET_CODE = process.env.PROCESS_SECRET_CODE || 'seceret'; // change to strong secret in prod
const SMTP_USER = process.env.SMTP_USER || 'yashwanth9182444@gmail.com';
const SMTP_PASS = process.env.SMTP_PASS || 'wolc bgvg emqr rxns';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const MONGO_DBNAME = process.env.MONGO_DBNAME || 'WTProject';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

// ----------------------------
// Passport Google Strategy
// ----------------------------
const GoogleStrategy = require('passport-google-oauth20').Strategy;
passport.use(new GoogleStrategy({
  clientID: GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
},
  async function (accessToken, refreshToken, profile, done) {
    try {
      const email = profile.emails && profile.emails[0] && profile.emails[0].value;
      if (!email) {
        return done(new Error('Google profile does not contain an email'), null);
      }

      let user = await User.findOne({ email });

      if (!user) {
        user = new User({
          name: profile.displayName || 'Google User',
          email,
          password: crypto.randomBytes(10).toString('hex'), // temporary password
          isActivated: true
        });
        await user.save();
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// route to trigger OAuth (redirect to Google)
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// callback route
router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/login',
    session: false
  }),
  (req, res) => {
    // create token and redirect to frontend with token
    const token = generateJWT(req.user);
    // Redirect to frontend login page with token query param
    res.redirect(`${FRONTEND_URL}/login?token=${token}`);
  }
);

// ----------------------------
// JWT generator helper
// ----------------------------
function generateJWT(user) {
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name, isAdmin: user.isAdmin },
    PROCESS_SECRET_CODE,
    { expiresIn: '1d' }
  );
}

// ----------------------------
// Google ID token verification (for one-click sign-in from frontend)
// ----------------------------
const oauthClient = new OAuth2Client(GOOGLE_CLIENT_ID);

router.post('/google', async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: 'Missing token in request body' });

  try {
    // Verify the token
    const ticket = await oauthClient.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID, // must match the client id used on frontend
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name || payload.email?.split('@')[0];

    if (!email) {
      return res.status(400).json({ message: 'Google token payload missing email' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      // create new user with random password (hash it)
      const tempPasswordPlain = Math.random().toString(36).slice(-8);
      const tempPasswordHashed = await bcrypt.hash(tempPasswordPlain, 10);

      user = new User({
        name,
        email,
        password: tempPasswordHashed,
        isActivated: true,
      });

      await user.save();
    }

    const authToken = jwt.sign({ id: user._id, email: user.email, name: user.name, isAdmin: user.isAdmin }, PROCESS_SECRET_CODE, {
      expiresIn: '1d',
    });

    res.json({ token: authToken, user });

  } catch (err) {
    console.error('Google login failed:', err);
    res.status(401).json({ message: 'Invalid Google token', error: err.message });
  }
});

// ----------------------------
// Middleware / app-wide setup (body parser, cors) - note: if this router is used by main app that already sets these, you don't need duplicate
// ----------------------------
router.use(bodyParser.json());
router.use(cors());
router.use(express.json());

// ----------------------------
// Example routes (existing code) - keep as you had them but with JWT secret variable used
// ----------------------------

router.get('/allusers', verifyToken, isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const search = req.query.search || '';
    const isAdminQuery = req.query.isAdmin;
    const isSuspended = req.query.isSuspended;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (isAdminQuery !== undefined) {
      query.isAdmin = isAdminQuery === 'true';
    }
    if (isSuspended !== undefined) {
      query.isSuspended = isSuspended === 'true';
    }
    const skip = (page - 1) * pageSize;
    const users = await User.find(query, '-password')
      .skip(skip)
      .limit(pageSize)
      .exec();
    const totalUsers = await User.countDocuments(query);
    if (!users.length) {
      return res.status(404).json({ message: 'No users found' });
    }
    res.status(200).json({
      data: users,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / pageSize),
      totalCount: totalUsers
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      message: 'Error occurred while fetching users',
      error: error.message
    });
  }
});

// Suspend User
router.put("/users/:id/suspend", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isSuspended = true;
    await user.save();

    res.json({ message: "User suspended successfully", user });
  } catch (error) {
    res.status(500).json({ message: "Error updating user status" });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and newpassword are required' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const updatedUser = await User.findOneAndUpdate(
      { email: email },
      { password: hashedPassword },
      { new: true }
    );
    if (!updatedUser) return res.status(404).json({ message: "user not found" });
    res.status(200).json({ message: "password updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Forgot password (sends email)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const resetLink = `${FRONTEND_URL}/reset-password`;
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      service: 'gmail',
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    });
    const mailOptions = {
      from: SMTP_USER,
      to: email,
      subject: 'Reset Link for Password',
      html: `
            <h2>Hi ${email} Welcome to Event Management and Ticket Ordering </h2>
            <p>Please click the below link to reset your password:</p>
            <b><a href="${resetLink}">Reset Password</a></b>
            `
    };
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error sending email' });
      }
      console.log('Email sent:' + info.response);
      res.status(201).json({
        message: 'Please check your email for reset link'
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const activationToken = uuidv4();
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      isActivated: false,
      activationToken,
    });
    await newUser.save();

    const activationLink = `${BACKEND_URL}/auth/activate/${activationToken}`;
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      service: 'gmail',
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    });
    const mailOptions = {
      from: SMTP_USER,
      to: email,
      subject: 'Activate Your Event Management & Ticket Ordering Account',
      html: `...` // keep your rich HTML template here
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error sending email' });
      }
      console.log('Email sent:' + info.response);
      setTimeout(() => {
        res.status(201).json({
          message: 'User registered successfully. Please check your email for the activation link.',
        });
      }, 100);
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return res.status(400).json({ error: "Please provide email and password" });

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!user.isActivated) return res.status(403).json({ error: "Your account is not activated. Please check your email for the activation link." });
    if (user.isSuspended) return res.status(403).json({ error: "Your account is suspended. Please contact support." });

    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) return res.status(400).json({ error: "Invalid email or password" });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin },
      PROCESS_SECRET_CODE,
      { expiresIn: "1h" }
    );

    res.status(200).json({ token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Activation endpoint
router.get('/activate/:token', async (req, res) => {
  const { token } = req.params;
  try {
    const user = await User.findOne({ activationToken: token });
    if (!user) return res.status(400).json({ message: 'Invalid or expired activation link' });

    user.isActivated = true;
    user.activationToken = undefined;
    await user.save();

    res.send(`
      <html> ... activation success page HTML ... </html>
    `);
  } catch (error) {
    console.error("Activation error:", error);
    res.status(500).json({ message: 'Server error during activation.' });
  }
});

// Check email
router.post('/check-email', async (req, res) => {
  console.log("Request received:", req.body);
  const { email } = req.body;

  try {
    const user = await User.findOne({ email: email });
    if (user) {
      return res.json({ exists: true, isSuspended: user.isSuspended });
    } else {
      return res.json({ exists: false });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ----------------------------
// Database connection
// ----------------------------
async function connectDb() {
  await mongoose.connect(MONGO_URI, {
    dbName: MONGO_DBNAME
  });
  console.log("MongoDb connected");
}
connectDb().catch((err) => {
  console.error(err);
});

module.exports = router;
