import mongoose from "mongoose";
import User from "./models/User.js";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

async function check() {
    console.log("--- DEBUGGING DB ---");

    // Check Users
    const userCount = await User.countDocuments();
    console.log(`User Count: ${userCount}`);
    const users = await User.find({}, 'email department fullName').lean();
    console.log("Users:", JSON.stringify(users, null, 2));

    // Check Logs
    const logCount = await Log.countDocuments();
    console.log(`Log Count: ${logCount}`);
    const logs = await Log.find().limit(5).lean();
    console.log("Logs (First 5):", JSON.stringify(logs, null, 2));

    mongoose.connection.close();
}

check().catch(err => {
    console.error(err);
    mongoose.connection.close();
});
