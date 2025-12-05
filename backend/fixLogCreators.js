import mongoose from "mongoose";
import Log from "./models/Log.js";
import User from "./models/User.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

console.log("✅ MongoDB connected");

try {
    // Find all logs with "Teacher" as createdBy
    const logsWithTeacher = await Log.find({ createdBy: "Teacher" });

    console.log(`\n📊 Found ${logsWithTeacher.length} logs with "Teacher" as creator\n`);

    if (logsWithTeacher.length === 0) {
        console.log("✅ No logs need updating!");
        mongoose.connection.close();
        process.exit(0);
    }

    let updated = 0;
    let failed = 0;

    for (const log of logsWithTeacher) {
        try {
            // Try to find the user by email
            const user = await User.findOne({ email: log.createdByEmail });

            if (user && user.fullName) {
                // Update the log with the actual user's full name
                log.createdBy = user.fullName;
                await log.save();
                console.log(`✅ Updated: "${log.title}" -> Created by: ${user.fullName}`);
                updated++;
            } else {
                console.log(`⚠️  Could not find user for: "${log.title}" (${log.createdByEmail})`);
                failed++;
            }
        } catch (error) {
            console.error(`❌ Error updating log "${log.title}":`, error.message);
            failed++;
        }
    }

    console.log(`\n🎉 Update complete!`);
    console.log(`   ✅ Updated: ${updated} logs`);
    console.log(`   ❌ Failed: ${failed} logs`);

    mongoose.connection.close();
} catch (error) {
    console.error("❌ Error fixing log creators:", error);
    mongoose.connection.close();
}
