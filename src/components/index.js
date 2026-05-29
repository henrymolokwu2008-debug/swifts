// Load environment variables from .env file
require('dotenv').config();
const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./models/User'); // Import the User model

const app = express();
// Configure CORS to allow requests from your React frontend
app.use(cors());
app.use(express.json());

// Use the same Client ID from your React frontend
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const client = new OAuth2Client(GOOGLE_CLIENT_ID);
const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_key_change_this";

/**
 * Middleware to protect routes
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) return res.status(401).json({ error: "Access denied: No token provided" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid or expired token" });
    req.user = user;
    next();
  });
};

// ---------------------------------------
// MongoDB Connection
// ---------------------------------------
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/dex_auth";
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// ---------------------------------------
// Google Auth Verification Logic
/**
 * Verification Logic
 */
async function verifyGoogleToken(token) {
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return null;
  }
}

// ---------------------------------------
/**
 * Auth Route
 */
app.post('/api/v1/auth/google', async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: "Token is required" });
  }

  const payload = await verifyGoogleToken(token);
  
  if (payload) {
    let user;
    try {
      // Find user by Google ID (sub)
      user = await User.findOne({ googleId: payload.sub });

      if (!user) {
        // If user doesn't exist, create a new one
        user = new User({
          googleId: payload.sub,
          email: payload.email,
          name: payload.name,
          picture: payload.picture,
        });
        await user.save();
        console.log("New user registered:", user.email);
      } else {
        console.log("User logged in:", user.email);
        // Optionally, update user's name/picture if they changed in Google
        user.name = payload.name;
        user.picture = payload.picture;
        await user.save();
      }
      
      // Issue JWT
      const token = jwt.sign(
        { id: user._id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({ success: true, token, user: { name: user.name, email: user.email, picture: user.picture } });

    } catch (dbError) {
      console.error("Database operation failed:", dbError);
      res.status(500).json({ success: false, message: "Internal server error during authentication" });
    }
  } else {
    res.status(401).json({ success: false, message: "Invalid ID Token" });
  }
});

/**
 * Example Protected Route
 */
app.get('/api/v1/user/profile', authenticateToken, async (req, res) => {
  res.json({ message: "This is a protected route", user: req.user });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));