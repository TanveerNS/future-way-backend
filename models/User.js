// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'counsellor', 'admin'], default: 'user' },
  avatar: { type: String }, // store file path like '/uploads/avatar-123.jpg' or remote URL
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// To hide password field when converting to JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
