import mongoose from "mongoose";
import User from "./models/User.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

try {
    // Delete users with role 'Student' or 'student'
    const result = await User.deleteMany({
        role: { $in: ['Student', 'student'] }
    });

    console.log(`✅ Deleted ${result.deletedCount} student accounts.`);

    // Also specifically delete the test student accounts if they had different roles for some reason
    const studentEmails = [
        'dsk@student.tce.edu',
        'ms@student.tce.edu',
        'js@student.tce.edu',
        'sh@student.tce.edu',
        'ravi@student.tce.edu',
        'vijay@student.tce.edu'
    ];

    const specificResult = await User.deleteMany({
        email: { $in: studentEmails }
    });

    console.log(`✅ Deleted ${specificResult.deletedCount} specific student emails.`);

} catch (error) {
    console.error("❌ Error deleting students:", error);
} finally {
    mongoose.connection.close();
}
