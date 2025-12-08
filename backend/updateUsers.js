import mongoose from "mongoose";
import fs from "fs";
import csv from "csv-parser";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

const results = [];

fs.createReadStream("users.csv")
    .pipe(csv())
    .on("data", (data) => results.push(data))
    .on("end", async () => {
        try {
            let updated = 0;
            let created = 0;
            let skipped = 0;

            for (let user of results) {
                // Check if user already exists
                const existingUser = await User.findOne({ email: user.email });

                if (existingUser) {
                    // Update existing user with new fields
                    const hashedPassword = user.password ? await bcrypt.hash(user.password, 10) : existingUser.password;

                    existingUser.fullName = user.fullName || user.name || existingUser.fullName;
                    existingUser.password = hashedPassword;
                    existingUser.role = user.role || existingUser.role;
                    existingUser.department = user.department || existingUser.department;

                    await existingUser.save();

                    // Propagate changes to Logs (Name Sync)
                    // If Name changed in CSV, update all logs created by this user
                    if (user.fullName || user.name) {
                        const newName = user.fullName || user.name;
                        // Match logs by creator's email (case-insensitive)
                        // This ensures logs created by e.g. "DraftUser" are updated to "StartUser"
                        await Log.updateMany(
                            { createdByEmail: { $regex: new RegExp(`^${user.email}$`, "i") } },
                            { $set: { createdBy: newName } }
                        );
                    }

                    console.log(`🔄 Updated: ${user.email} (synced logs)`);
                    updated++;
                } else {
                    // Create new user
                    const hashedPassword = await bcrypt.hash(user.password, 10);

                    const newUser = new User({
                        fullName: user.fullName || user.name || '',
                        email: user.email,
                        password: hashedPassword,
                        role: user.role || 'Assistant Professor',
                        department: user.department || '',
                    });

                    await newUser.save();
                    console.log(`✅ Created: ${user.email}`);
                    created++;
                }
            }

            console.log(`\n🎉 Update complete!`);
            console.log(`   ✅ Created: ${created} users`);
            console.log(`   🔄 Updated: ${updated} users`);
            console.log(`   ⏭️  Skipped: ${skipped} users`);
            mongoose.connection.close();
        } catch (error) {
            console.error("❌ Error updating users:", error);
            mongoose.connection.close();
        }
    });
