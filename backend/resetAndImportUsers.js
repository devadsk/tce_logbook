import mongoose from "mongoose";
import fs from "fs";
import csv from "csv-parser";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

console.log("⚠️  Resetting Database...");

try {
    // 1. Clear Database
    await User.deleteMany({});
    console.log("🗑️  Deleted all Users.");

    await Log.deleteMany({});
    console.log("🗑️  Deleted all Logs.");

    // 2. Import from CSV
    const results = [];

    fs.createReadStream("users.csv")
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", async () => {
            try {
                let imported = 0;

                console.log("📥 Starting Import from users.csv...");

                for (let user of results) {
                    const hashedPassword = await bcrypt.hash(user.password, 10);

                    const newUser = new User({
                        fullName: user.fullName || user.name || '',
                        email: user.email,
                        password: hashedPassword,
                        role: user.role || 'Assistant Professor',
                        department: user.department || '',
                    });

                    await newUser.save();
                    console.log(`✅ Imported: ${user.email}`);
                    imported++;
                }

                console.log(`\n🎉 Reset & Import complete!`);
                console.log(`   ✅ Imported: ${imported} users`);
                mongoose.connection.close();
            } catch (error) {
                console.error("❌ Error importing users:", error);
                mongoose.connection.close();
            }
        });
} catch (error) {
    console.error("❌ Error resetting database:", error);
    mongoose.connection.close();
}
