import mongoose from "mongoose";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

console.log("✅ MongoDB connected");

const sampleLogs = [
    {
        title: "Department Meeting Minutes",
        description: "Monthly department meeting held on Dec 1, 2025. Discussed curriculum updates, student performance, and upcoming events.",
        createdBy: "Dr. Rajesh Kumar",
        createdByEmail: "admin1@tce.edu",
        category: "Meeting",
        status: "Published",
    },
    {
        title: "Student Attendance Report",
        description: "Weekly attendance summary for all classes. Overall attendance rate is 87%. Action required for students with less than 75% attendance.",
        createdBy: "Prof. Priya Sharma",
        createdByEmail: "admin2@tce.edu",
        category: "Report",
        status: "Published",
    },
    {
        title: "Exam Schedule Circular",
        description: "End semester examination schedule for December 2025. Exams will be conducted from Dec 15-25. Students must carry ID cards.",
        createdBy: "Dr. Arun Patel",
        createdByEmail: "admin3@tce.edu",
        category: "Circular",
        status: "Published",
    },
    {
        title: "Faculty Development Program",
        description: "Workshop on modern teaching methodologies scheduled for Dec 10, 2025. All faculty members are requested to attend.",
        createdBy: "Dr. Meena Iyer",
        createdByEmail: "admin4@tce.edu",
        category: "Event",
        status: "Published",
    },
    {
        title: "Lab Equipment Maintenance",
        description: "Quarterly maintenance report for computer lab. All systems are functioning properly. New software updates installed.",
        createdBy: "Prof. Suresh Reddy",
        createdByEmail: "admin5@tce.edu",
        category: "Maintenance",
        status: "Published",
    },
    {
        title: "Research Paper Submission Deadline",
        description: "Reminder: Research paper submissions for the annual conference are due by Dec 20, 2025.",
        createdBy: "Dr. Rajesh Kumar",
        createdByEmail: "admin1@tce.edu",
        category: "Circular",
        status: "Draft",
    },
];

try {
    let imported = 0;
    let skipped = 0;

    for (let logData of sampleLogs) {
        // Check if log already exists (by title)
        const existingLog = await Log.findOne({ title: logData.title });

        if (existingLog) {
            console.log(`⏭️  Skipped (already exists): ${logData.title}`);
            skipped++;
            continue;
        }

        const newLog = new Log(logData);
        await newLog.save();
        console.log(`✅ Imported: ${logData.title}`);
        imported++;
    }

    console.log(`\n🎉 Import complete!`);
    console.log(`   ✅ Imported: ${imported} logs`);
    console.log(`   ⏭️  Skipped: ${skipped} logs (already exist)`);
    mongoose.connection.close();
} catch (error) {
    console.error("❌ Error importing logs:", error);
    mongoose.connection.close();
}
