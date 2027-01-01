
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
const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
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
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

// PASSWORD HASHING
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);

  return `scrypt$${salt}$${key.toString("hex")}`;
}

// PASSWORD VERIFICATION
async function verifyPassword(password, storedPassword) {
  const parts = storedPassword.split("$");

  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const salt = parts[1];
  const originalHash = Buffer.from(parts[2], "hex");
  const newHash = await scrypt(password, salt, 64);

  return (
    originalHash.length === newHash.length &&
    crypto.timingSafeEqual(originalHash, newHash)
  );
}

// VALIDATION
function validUid(uid) {
  return typeof uid === "string" && /^\d{6,10}$/.test(uid);
}

function validProvider(provider) {
  return provider === "google" || provider === "facebook";
}

function validId(id) {
  return typeof id === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id);
}

// HOME
app.get("/", (req, res) => {
  res.send("FFI Spin Backend is running!");
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend connected successfully"
  });
});

// CREATE ACCOUNT
app.post("/api/auth/register", async (req, res) => {
  try {
    const { uid, name, id, password, provider } = req.body;

    if (!uid || !name || !id || !password || !provider) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (!validUid(uid)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Free Fire UID."
      });
    }

    if (!validProvider(provider)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider selection."
      });
    }

    if (!validId(id.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid account ID."
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedId = id.trim().toLowerCase();

    const existingId = await User.findOne({ id: normalizedId });

    if (existingId) {
      return res.status(409).json({
        success: false,
        message: "This account ID is already registered."
      });
    }

    const existingUid = await User.findOne({ uid });

    if (existingUid) {
      return res.status(409).json({
        success: false,
        message: "This Free Fire UID is already registered."
      });
    }

    const hashedPassword = await hashPassword(password);

    await User.create({
      uid,
      name: name.trim(),
      id: normalizedId,
      password: hashedPassword,
      provider
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully."
    });

  } catch (error) {
    console.error("Register Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Account ID or UID already exists."
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { uid, id, password, provider } = req.body;

    if (!uid || !id || !password || !provider) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (!validUid(uid) || !validProvider(provider)) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details."
      });
    }

    const user = await User.findOne({
      id: id.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid login details."
      });
    }

    const passwordCorrect = await verifyPassword(
      password,
      user.password
    );

    if (
      !passwordCorrect ||
      user.uid !== uid ||
      user.provider !== provider
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid login details."
      });
    }

    return res.json({
      success: true,
      message: "Login successful.",
      user: {
        uid: user.uid,
        name: user.name,
        id: user.id,
        provider: user.provider
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    res.status(500).json({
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
