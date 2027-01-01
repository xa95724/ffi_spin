
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "https://ffi-spin.vercel.app",
    credentials: true
}));

app.use(express.json());

// MongoDB User Schema
const userSchema = new mongoose.Schema({
    uid: {
        type: String,
        required: true,
        unique: true,
        trim: true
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

// Health Check API
app.get("/api/health", (req, res) => {
    const dbStatus =
        mongoose.connection.readyState === 1
            ? "connected"
            : "disconnected";

    const isHealthy = dbStatus === "connected";

    res.status(isHealthy ? 200 : 503).json({
        success: isHealthy,
        message: isHealthy
            ? "Server is healthy"
            : "Database connection unavailable",

        status: {
            server: "running",
            database: dbStatus
        },

        timestamp: new Date().toISOString()
    });
});

// Save Free Fire UID
app.post("/api/uid", async (req, res) => {
    try {
        const { uid } = req.body;

        // Validation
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

        // Check existing UID
        const existingUser = await User.findOne({
            uid: cleanUID
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This UID is already registered."
            });
        }

        // Save UID in MongoDB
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
