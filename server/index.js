require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const messageRoutes = require("./routes/messageRoutes");

const connectDB = require("./config/db");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/ai", aiRoutes);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/messages", messageRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Frameflow API is running!");
});

// Server configuration
const PORT = process.env.PORT || 5001;

// Connect to database, then start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Frameflow server running on port ${PORT}`);
    });
};

startServer();
