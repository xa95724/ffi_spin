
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

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "https://ffi-spin.vercel.app",
  credentials: true
}));

app.use(express.json());

// User Schema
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
      default: "email"
    }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

// Password hashing using Node.js crypto
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, 64);

  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

// Password verification
async function verifyPassword(password, storedPassword) {
  const parts = storedPassword.split("$");

  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const salt = parts[1];
  const originalHash = Buffer.from(parts[2], "hex");
  const derivedKey = await scrypt(password, salt, 64);

  return (
    originalHash.length === derivedKey.length &&
    crypto.timingSafeEqual(originalHash, derivedKey)
  );
}

// Home route
app.get("/", (req, res) => {
  res.send("FFI Spin Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend connected successfully"
  });
});

// CREATE ACCOUNT
app.post("/api/auth/register", async (req, res) => {
  try {
    const { uid, name, id, password } = req.body;

    if (!uid || !name || !id || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (!/^\d{6,10}$/.test(uid)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Free Fire UID."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email ID."
      });
    }

    if (password.length < 8) {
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
        message: "This ID is already registered."
      });
    }

    const hashedPassword = await hashPassword(password);

    // Upgrade an old UID-only record if it exists.
    const existingUid = await User.findOne({ uid });

    if (existingUid) {
      if (existingUid.id) {
        return res.status(409).json({
          success: false,
          message: "This Free Fire UID is already registered."
        });
      }

      existingUid.name = name.trim();
      existingUid.id = normalizedId;
      existingUid.password = hashedPassword;
      existingUid.provider = "email";

      await existingUid.save();

      return res.status(201).json({
        success: true,
        message: "Account created successfully."
      });
    }

    await User.create({
      uid,
      name: name.trim(),
      id: normalizedId,
      password: hashedPassword,
      provider: "email"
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
        message: "ID or UID already exists."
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
    const { uid, id, password } = req.body;

    if (!uid || !id || !password) {
      return res.status(400).json({
        success: false,
        message: "UID, ID and password are required."
      });
    }

    const user = await User.findOne({
      id: id.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid ID or password."
      });
    }

    const isValid = await verifyPassword(password, user.password);

    if (!isValid || user.uid !== uid) {
      return res.status(401).json({
        success: false,
        message: "Invalid login details."
      });
    }

    res.json({
      success: true,
      message: "Login successful.",
      user: {
        uid: user.uid,
        name: user.name,
        id: user.id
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

// UID CHECK (does not create a separate user document)
app.post("/api/uid", async (req, res) => {
  try {
    const { uid } = req.body;

    if (!uid || !/^\d{6,10}$/.test(uid)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Free Fire UID."
      });
    }

    const existingUser = await User.findOne({
      uid,
      id: { $exists: true, $ne: "" }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This UID is already registered."
      });
    }

    res.json({
      success: true,
      message: "UID is available."
    });

  } catch (error) {
    console.error("UID Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error."
    });
  }
});

// Start server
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