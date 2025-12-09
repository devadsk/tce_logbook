import mongoose from "mongoose";
import Log from "./models/Log.js";

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

const logs = [
    {
        title: "Fashion Dept Meeting",
        description: "Discussing new curriculum for 2026. Important points covered regarding semester exams.",
        createdBy: "Dr. Rajesh Kumar",
        createdByEmail: "admin1@tce.edu",
        category: "Meeting",
        status: "Published",
        photos: []
    },
    {
        title: "Fashion HOD Report",
        description: "Monthly status report for Fashion Designing department. Performance metrics enclosed.",
        createdBy: "Dr. Mahasriya S K",
        createdByEmail: "admin4@tce.edu",
        category: "Report",
        status: "Published",
        photos: []
    },
    {
        title: "IT Class Activity",
        description: "Coding session on React Native components. Students built a todo app.",
        createdBy: "Dr. Lakshmi Devi",
        createdByEmail: "admin2@tce.edu",
        category: "Class Activity",
        status: "Published",
        photos: []
    },
    {
        title: "My Private Draft",
        description: "Notes for upcoming paper on Textile Strength. Pending review.",
        createdBy: "Dr. Rajesh Kumar",
        createdByEmail: "admin1@tce.edu",
        category: "Others",
        status: "Draft",
        photos: []
    },
    {
        title: "Electronics Lab Audit",
        description: "Audit of the new oscilloscope equipment.",
        createdBy: "Dr. Suresh Babu",
        createdByEmail: "admin3@tce.edu",
        category: "Report",
        status: "Published",
        photos: []
    }
];

try {
    const result = await Log.insertMany(logs);
    console.log(`✅ ${result.length} Dummy logs created successfully!`);
} catch (error) {
    console.error("Error creating logs:", error);
}

mongoose.connection.close();
