// models/Log.js
import mongoose from "mongoose";

const logSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    createdBy: {
        type: String,
        required: true,
    },
    createdByEmail: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        enum: ["Meeting", "Report", "Class Activity", "Events", "Others"],
        default: "Others",
    },
    status: {
        type: String,
        enum: ["Draft", "Published"],
        default: "Draft",
    },
    photos: {
        type: [String], // Array of photo URLs or base64 strings
        default: [],
    },
}, { timestamps: true });

const Log = mongoose.model("Log", logSchema);
export default Log;
