
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import {
  initializeApp,
  cert,
  getApps
} from "firebase-admin/app";

import {
  getAuth
} from "firebase-admin/auth";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "https://ffi-spin.vercel.app",
  credentials: true
}));

app.use(express.json());

// Firebase Admin initialization
let firebaseAuth = null;

if (
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  process.env.FIREBASE_PRIVATE_KEY
) {
  const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
        })
      });

  firebaseAuth = getAuth(firebaseApp);

  console.log("Firebase Admin Connected");
}

// MongoDB User Schema
const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    unique: true,
    sparse: true
  },

  uid: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },

  name: {
    type: String,
    default: ""
  },

  email: {
    type: String,
    default: ""
  },

  photoURL: {
    type: String,
    default: ""
  },

  provider: {
    type: String,
    default: ""
  }
}, {
  timestamps: true
});

const User = mongoose.model("User", userSchema);

// Test API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Spin Website Backend is Running!"
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1
      ? "connected"
      : "disconnected";

  res.status(dbStatus === "connected" ? 200 : 503).json({
    success: dbStatus === "connected",
    message: dbStatus === "connected"
      ? "Server is healthy"
      : "Database connection unavailable",
    status: {
      server: "running",
      database: dbStatus,
      firebase: firebaseAuth ? "configured" : "not configured"
    },
    timestamp: new Date().toISOString()
  });
});

// Google + Facebook Authentication API
app.post("/api/auth/login", async (req, res) => {
  try {
    if (!firebaseAuth) {
      return res.status(503).json({
        success: false,
        message: "Firebase authentication is not configured."
      });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing."
      });
    }

    const token = authHeader.split("Bearer ")[1];

    // Verify Firebase token
    const decoded = await firebaseAuth.verifyIdToken(token);

    const provider = decoded.firebase?.sign_in_provider || "";

    if (!["google.com", "facebook.com"].includes(provider)) {
      return res.status(403).json({
        success: false,
        message: "Only Google and Facebook login are supported."
      });
    }

    // Create or update user
    const user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      {
        $set: {
          name: decoded.name || "",
          email: decoded.email || "",
          photoURL: decoded.picture || "",
          provider
        },
        $setOnInsert: {
          firebaseUid: decoded.uid
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        provider: user.provider
      }
    });

  } catch (error) {
    console.error("Authentication Error:", error);

    return res.status(401).json({
      success: false,
      message: "Authentication failed. Please login again."
    });
  }
});

// Save Free Fire UID
app.post("/api/uid", async (req, res) => {
  try {
    const { uid } = req.body;

    if (!uid || typeof uid !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please enter your Free Fire UID."
      });
    }

    const cleanUID = uid.trim();

    if (!/^\d{6,20}$/.test(cleanUID)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid numeric UID."
      });
    }

    const existingUser = await User.findOne({
      uid: cleanUID
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This UID is already registered."
      });
    }

    const newUser = await User.create({
      uid: cleanUID
    });

    return res.status(201).json({
      success: true,
      message: "UID saved successfully!",
      user: {
        id: newUser._id,
        uid: newUser.uid
      }
    });

  } catch (error) {
    console.error("UID API Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again."
    });
  }
});

// Connect database and start server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Atlas Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    process.exit(1);
  }
}

startServer();