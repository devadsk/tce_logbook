import mongoose from "mongoose";
import fs from "fs";
import csv from "csv-parser";
import bcrypt from "bcryptjs";
import User from "./models/User.js"; // Make sure User.js also uses `export default`

// MongoDB connection
await mongoose.connect("mongodb+srv://devasathish_db_user:12345@tceportalapp.vxker1n.mongodb.net/?retryWrites=true&w=majority&appName=tceportalapp");

const results = [];

fs.createReadStream("users.csv")
  .pipe(csv())
  .on("data", (data) => results.push(data))
  .on("end", async () => {
    try {
      let imported = 0;
      let skipped = 0;

      for (let user of results) {
        // Check if user already exists
        const existingUser = await User.findOne({ email: user.email });

        if (existingUser) {
          console.log(`⏭️  Skipped (already exists): ${user.email}`);
          skipped++;
          continue;
        }

        const hashedPassword = await bcrypt.hash(user.password, 10);

        const newUser = new User({
          fullName: user.fullName || user.name || '',
          email: user.email,
          password: hashedPassword,
          role: user.role || 'student',
          department: user.department || '',
          employeeId: user.employeeId || '',
          phone: user.phone || '',
          picture: user.picture || '',
        });

        await newUser.save();
        console.log(`✅ Imported: ${user.email}`);
        imported++;
      }

      console.log(`\n🎉 Import complete!`);
      console.log(`   ✅ Imported: ${imported} users`);
      console.log(`   ⏭️  Skipped: ${skipped} users (already exist)`);
      mongoose.connection.close();
    } catch (error) {
      console.error("❌ Error importing users:", error);
      mongoose.connection.close();
    }
  });
