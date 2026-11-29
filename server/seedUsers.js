
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const users = [
            {
                name: "Frameflow Admin",
                email: "admin@frameflow.com",
                password: "Admin123456",
                role: "Admin",
            },
            {
                name: "Frameflow Team",
                email: "team@frameflow.com",
                password: "Team123456",
                role: "Team",
            },
        ];

        for (const userData of users) {
            const existingUser = await User.findOne({
                email: userData.email,
            });

            if (!existingUser) {
                await User.create(userData);
                console.log(`${userData.role} account created`);
            } else {
                console.log(`${userData.role} account already exists`);
            }
        }

        await mongoose.disconnect();
        console.log("User seeding completed");
    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
        await mongoose.disconnect();
    }
};

seedUsers();
