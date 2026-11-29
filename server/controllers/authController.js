
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendPasswordResetEmail } = require("../config/mailer");


// Register a new user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const role = "Client";

        // Check required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "Please provide all required fields",
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists",
            });
        }

        // Create user (password is hashed by User model)
        const user = await User.create({
            name,
            email,
            password,
            role,
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        // Find user by email
        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        // Verify password
        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find(
            { role: { $in: ["Client", "Team"] } },
            "name email role"
        );

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};



// Admin updates a Client or Team account
const updateUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const user = await User.findById(req.params.id);

        if (!user || !["Client", "Team"].includes(user.role)) {
            return res.status(404).json({ message: "Client or Team account not found" });
        }

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({ message: "Name cannot be empty" });
            }
            user.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({ message: "Email cannot be empty" });
            }

            const normalizedEmail = email.toLowerCase().trim();
            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: user._id },
            });

            if (existingUser) {
                return res.status(409).json({ message: "Email is already in use" });
            }

            user.email = normalizedEmail;
        }

        if (password !== undefined && password !== "") {
            if (typeof password !== "string" || password.length < 6) {
                return res.status(400).json({
                    message: "Password must be at least 6 characters",
                });
            }
            user.password = password;
        }

        await user.save();

        res.status(200).json({
            message: "User updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const forgotAdminPassword = async (req, res) => {
    const message = "If this email belongs to an Admin account, password-reset instructions will be sent.";

    try {
        const email = req.body.email;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(200).json({ message });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
            role: "Admin",
        }).select("+passwordResetTokenHash +passwordResetExpires");

        if (!user) {
            return res.status(200).json({ message });
        }

        const token = crypto.randomBytes(32).toString("hex");
        user.passwordResetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
        user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();

        try {
            await sendPasswordResetEmail(user.email, token);
        } catch (emailError) {
            user.passwordResetTokenHash = undefined;
            user.passwordResetExpires = undefined;
            await user.save();
            console.error("Password-reset email failed:", emailError.message);
        }

        return res.status(200).json({ message });
    } catch (error) {
        console.error("Forgot password error:", error.message);
        return res.status(200).json({ message });
    }
};

const resetAdminPassword = async (req, res) => {
    try {
        const { token, password } = req.body;

        if (typeof token !== "string" || !token || typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                message: "A valid reset link and a password of at least 6 characters are required.",
            });
        }

        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

        const user = await User.findOne({
            role: "Admin",
            passwordResetTokenHash: tokenHash,
            passwordResetExpires: { $gt: new Date() },
        }).select("+passwordResetTokenHash +passwordResetExpires");

        if (!user) {
            return res.status(400).json({
                message: "This reset link is invalid or expired. Please request a new one.",
            });
        }

        user.password = password;
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        return res.status(200).json({
            message: "Admin password reset successfully. You can now sign in.",
        });
    } catch (error) {
        console.error("Reset password error:", error.message);
        return res.status(500).json({
            message: "Unable to reset the password. Please try again.",
        });
    }
};

module.exports = { registerUser, loginUser, getUsers, updateUser, forgotAdminPassword, resetAdminPassword };
