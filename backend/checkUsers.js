import mongoose from "mongoose";
import User from "./models/User.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

console.log("✅ MongoDB connected\n");

try {
    const users = await User.find({});

    console.log(`📊 Total users: ${users.length}\n`);

    console.log("User Details:");
    console.log("=".repeat(80));

    users.forEach((user, index) => {
        console.log(`${index + 1}. Email: ${user.email}`);
        console.log(`   Full Name: ${user.fullName || '❌ MISSING'}`);
        console.log(`   Role: ${user.role || 'N/A'}`);
        console.log(`   Department: ${user.department || 'N/A'}`);
        console.log(`   Employee ID: ${user.employeeId || 'N/A'}`);
        console.log("-".repeat(80));
    });

    // Check for users without fullName
    const usersWithoutName = users.filter(u => !u.fullName);

    if (usersWithoutName.length > 0) {
        console.log(`\n⚠️  WARNING: ${usersWithoutName.length} users don't have a fullName:`);
        usersWithoutName.forEach(u => {
            console.log(`   - ${u.email}`);
        });
    } else {
        console.log(`\n✅ All users have proper fullName values!`);
    }

    mongoose.connection.close();
} catch (error) {
    console.error("❌ Error checking users:", error);
    mongoose.connection.close();
}
