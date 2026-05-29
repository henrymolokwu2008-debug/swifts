const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Google OAuth specific fields
  googleId: {
    type: String,
    unique: true,
    sparse: true, // Allows null values, but ensures uniqueness for non-null
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
  },
  picture: {
    type: String,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);