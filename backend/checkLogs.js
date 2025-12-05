import mongoose from "mongoose";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

console.log("✅ MongoDB connected\n");

try {
    const logs = await Log.find({}).sort({ createdAt: -1 });

    console.log(`📊 Total logs: ${logs.length}\n`);

    console.log("Log Details:");
    console.log("=".repeat(100));

    logs.forEach((log, index) => {
        console.log(`${index + 1}. Title: ${log.title}`);
        console.log(`   Created By: ${log.createdBy}`);
        console.log(`   Email: ${log.createdByEmail}`);
        console.log(`   Category: ${log.category}`);
        console.log(`   Status: ${log.status}`);
        console.log(`   Created: ${log.createdAt.toLocaleString()}`);
        console.log("-".repeat(100));
    });

    // Check for logs with "Teacher" as creator
    const logsWithTeacher = logs.filter(l => l.createdBy === "Teacher");

    if (logsWithTeacher.length > 0) {
        console.log(`\n⚠️  WARNING: ${logsWithTeacher.length} logs still show "Teacher" as creator:`);
        logsWithTeacher.forEach(l => {
            console.log(`   - "${l.title}" (${l.createdByEmail})`);
        });
    } else {
        console.log(`\n✅ All logs have proper creator names!`);
    }

    mongoose.connection.close();
} catch (error) {
    console.error("❌ Error checking logs:", error);
    mongoose.connection.close();
}
