// routes/user.js
import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Log from "../models/Log.js";

const router = express.Router();

// Update user profile
router.put("/update-profile", async (req, res) => {
    try {
        const { userId, fullName, email, password, role, department, phone, employeeId } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, error: "User ID is required" });
        }

        // 1. Find the user first to get their current (old) details
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const oldEmail = user.email;

        // 2. Update user fields
        if (fullName) user.fullName = fullName;
        if (email) user.email = email.toLowerCase().trim();
        if (role) user.role = role;
        if (department) user.department = department;
        if (phone) user.phone = phone;
        if (employeeId) user.employeeId = employeeId;

        // Handle Password Change
        const { currentPassword, newPassword } = req.body;
        if (newPassword && newPassword.trim().length > 0) {
            if (!currentPassword) {
                return res.status(400).json({ success: false, error: "Current password is required to change password." });
            }

            // Verify current password
            // User might have logged in via Google (no password), handle that case? 
            // Assuming normal auth for now or if password exists.
            if (!user.password) {
                return res.status(400).json({ success: false, error: "You are logged in via Google. Password change not applicable." });
            }

            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ success: false, error: "Incorrect current password." });
            }

            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }

        // 3. Save the updated user
        await user.save();

        // 4. Propagate changes to Logs
        // If the email or name changed, we need to update all logs created by this user
        // We find logs by the OLD email (since logs don't store ID)
        if (oldEmail) {
            const logUpdates = {};
            if (fullName) logUpdates.createdBy = fullName;
            if (email) logUpdates.createdByEmail = email.toLowerCase().trim();

            if (Object.keys(logUpdates).length > 0) {
                console.log(`Updating logs for old email: ${oldEmail}`);
                // Use regex for case-insensitive match on the old email to ensure we catch all logs
                const result = await Log.updateMany(
                    { createdByEmail: { $regex: new RegExp(`^${oldEmail}$`, "i") } },
                    { $set: logUpdates }
                );
                console.log(`Updated ${result.modifiedCount} logs`);
            }
        }

        // Return updated user (excluding password)
        const userResponse = user.toObject();
        delete userResponse.password;

        // Add id field for frontend compatibility
        userResponse.id = userResponse._id.toString();

        res.json({ success: true, user: userResponse });

    } catch (err) {
        console.error("Error updating profile:", err);
        res.status(500).json({ success: false, error: "Server error" });
    }
});



// Fetch all users (for mapping departments on frontend)
router.get("/all-users", async (req, res) => {
    try {
        const users = await User.find({}, 'fullName email department').lean();
        res.json({ success: true, users });
    } catch (err) {
        console.error("Error fetching users:", err);
        res.status(500).json({ success: false, error: "Server error" });
    }
});

export default router;
