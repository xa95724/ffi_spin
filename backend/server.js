
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";
import { promisify } from "util";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const scrypt = promisify(crypto.scrypt);

app.use(cors({
  origin: process.env.CLIENT_URL || "https://ffi-spin.vercel.app",
  credentials: true
}));

app.use(express.json());

// USER SCHEMA
const userSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  id: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  provider: {
    type: String,
    enum: ["google", "facebook"],
    required: true
  }
}, {
  timestamps: true
});

const User = mongoose.model("User", userSchema);

// PASSWORD HASHING
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);

  return `scrypt$${salt}$${key.toString("hex")}`;
}

// ROUTES
app.get("/", (req, res) => {
  res.send("FFI Spin Backend is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend connected successfully"
  });
});

// ONE-TIME GIFT CLAIM
app.post("/api/auth/claim", async (req, res) => {
  try {
    const { uid, id, password, provider } = req.body;

    if (!uid || !id || !password || !provider) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all fields."
      });
    }

    if (!/^\d{6,10}$/.test(uid)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Free Fire UID."
      });
    }

    if (!["google", "facebook"].includes(provider)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider selection."
      });
    }

    const normalizedId = id.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedId)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid account ID."
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    // CHECK DUPLICATE UID OR ID
    const existingUser = await User.findOne({
      $or: [
        { uid },
        { id: normalizedId }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "You have already claimed your gift."
      });
    }

    const hashedPassword = await hashPassword(password);

    await User.create({
      uid,
      id: normalizedId,
      password: hashedPassword,
      provider
    });

    return res.status(201).json({
      success: true,
      message: "Gift claim submitted successfully."
    });

  } catch (error) {
    console.error("Gift Claim Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already claimed your gift."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// START SERVER
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server Startup Error:", error);
    process.exit(1);
  }
}

startServer();
