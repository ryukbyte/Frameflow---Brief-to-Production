const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many login attempts. Please try again later." },
});

const forgotPasswordLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 3,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many reset requests. Please try again later." },
});

const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many reset attempts. Please try again later." },
});
const { protect, authorize } = require("../middleware/authMiddleware");

const {
    registerUser,
    loginUser,
    getUsers,
    updateUser,
    forgotAdminPassword,
    resetAdminPassword,
} = require("../controllers/authController");

// Registration route
router.post("/register", protect, authorize("Admin"), registerUser);
router.get("/users", protect, authorize("Admin"), getUsers);
router.put("/users/:id", protect, authorize("Admin"), updateUser);

// Login route
router.post("/login", loginLimiter, loginUser);
router.post("/forgot-admin-password", forgotPasswordLimiter, forgotAdminPassword);
router.post("/reset-admin-password", resetPasswordLimiter, resetAdminPassword);

module.exports = router;
