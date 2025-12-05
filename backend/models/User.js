// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: false,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String, // Hashed password for normal login
  },
  googleId: {
    type: String, // Store Google ID if logged in with Google
  },
  role: {
    type: String,
    enum: ["Assistant Professor", "Associate Professor", "Professor", "HOD", "Admin"],
    default: "Professor",
  },
  department: {
    type: String,
    trim: true,
  },
  employeeId: {
    type: String,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  picture: {
    type: String, // URL to profile picture
  },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;
