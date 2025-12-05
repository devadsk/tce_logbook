// routes/logs.js
import express from "express";
import Log from "../models/Log.js";

const router = express.Router();

// Get all logs (optimized - excludes photos for faster loading)
router.get("/logs", async (req, res) => {
    try {
        const includePhotos = req.query.includePhotos === 'true';

        // Fetch logs, excluding photos for list view to improve performance
        const logs = await Log.find()
            .select(includePhotos ? '' : '-photos') // Exclude photos unless explicitly requested
            .sort({ createdAt: -1 }) // Most recent first
            .lean(); // Use lean() for better performance

        // Transform _id to id for frontend compatibility
        const transformedLogs = logs.map(log => ({
            id: log._id.toString(),
            ...log,
            _id: log._id.toString(),
            photoCount: log.photos ? log.photos.length : 0, // Add photo count
        }));

        res.json({ success: true, logs: transformedLogs });
    } catch (err) {
        console.error("Error fetching logs:", err);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// Get single log by ID (includes photos)
router.get("/logs/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const log = await Log.findById(id).lean();

        if (!log) {
            return res.status(404).json({ success: false, error: "Log not found" });
        }

        res.json({
            success: true,
            log: {
                id: log._id.toString(),
                ...log,
                _id: log._id.toString(),
            }
        });
    } catch (err) {
        console.error("Error fetching log:", err);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// Create a new log
router.post("/logs", async (req, res) => {
    try {
        const { title, description, createdBy, createdByEmail, category, status, photos } = req.body;

        if (!title || !description || !createdBy || !createdByEmail) {
            return res.status(400).json({
                success: false,
                error: "Title, description, createdBy, and createdByEmail are required"
            });
        }

        const newLog = new Log({
            title,
            description,
            createdBy,
            createdByEmail,
            category: category || "Others",
            status: status || "Draft",
            photos: photos || [],
        });

        await newLog.save();

        // Return log with id field
        res.json({
            success: true,
            log: {
                id: newLog._id.toString(),
                ...newLog.toObject()
            }
        });
    } catch (err) {
        console.error("Error creating log:", err);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

// Update a log
router.put("/logs/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, status, photos } = req.body;

        // Build update object with only provided fields
        const updateData = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (category !== undefined) updateData.category = category;
        if (status !== undefined) updateData.status = status;
        if (photos !== undefined) updateData.photos = photos;

        const log = await Log.findByIdAndUpdate(
            id,
            updateData,
            { new: true } // Return updated document, but don't run validators for required fields
        );

        if (!log) {
            return res.status(404).json({ success: false, error: "Log not found" });
        }

        // Return log with id field
        res.json({
            success: true,
            log: {
                id: log._id.toString(),
                ...log.toObject()
            }
        });
    } catch (err) {
        console.error("Error updating log:", err);
        res.status(500).json({ success: false, error: err.message || "Server error" });
    }
});

// Delete a log
router.delete("/logs/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const log = await Log.findByIdAndDelete(id);

        if (!log) {
            return res.status(404).json({ success: false, error: "Log not found" });
        }

        res.json({ success: true, message: "Log deleted successfully" });
    } catch (err) {
        console.error("Error deleting log:", err);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

export default router;
