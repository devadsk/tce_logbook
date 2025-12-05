import mongoose from "mongoose";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

console.log("✅ MongoDB connected");

try {
    const result = await Log.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} logs.`);
    console.log("🎉 All logs cleared successfully!");
} catch (error) {
    console.error("❌ Error clearing logs:", error);
} finally {
    mongoose.connection.close();
}
