# Quick Installation Guide - expo-image-picker

## Issue: PowerShell Script Execution Disabled

If you're getting this error:
```
npm.ps1 cannot be loaded because running scripts is disabled on this system
```

## Solution Options:

### Option 1: Enable Script Execution (Recommended)

1. **Open PowerShell as Administrator**
   - Press `Win + X`
   - Select "Windows PowerShell (Admin)" or "Terminal (Admin)"

2. **Run this command:**
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

3. **Confirm by typing `Y` and pressing Enter**

4. **Close the admin PowerShell and open a regular terminal**

5. **Navigate to your project and install:**
   ```bash
   cd E:\Logbook\my-app
   npm install expo-image-picker
   ```

### Option 2: Use Command Prompt Instead

1. **Open Command Prompt (cmd)**
   - Press `Win + R`
   - Type `cmd` and press Enter

2. **Navigate to project:**
   ```bash
   cd E:\Logbook\my-app
   ```

3. **Install the package:**
   ```bash
   npm install expo-image-picker
   ```

### Option 3: Bypass Policy for Single Command

Run this in PowerShell:
```powershell
powershell -ExecutionPolicy Bypass -Command "npm install expo-image-picker"
```

## After Installation:

1. **Restart your development server** if it's running:
   - Press `Ctrl + C` in the terminal running the dev server
   - Run `npm start` or `npx expo start` again

2. **Test the photo upload feature:**
   - Open the app
   - Go to "Create New Report"
   - Tap "Add Photos" button
   - Select photos from your gallery
   - Verify they appear as thumbnails

## Verification:

Check if the package was installed successfully:
```bash
npm list expo-image-picker
```

You should see:
```
my-app@1.0.0 E:\Logbook\my-app
└── expo-image-picker@x.x.x
```

## Troubleshooting:

### If photos don't appear:
1. Make sure you granted photo library permission
2. Check the console for errors
3. Verify the package is installed: `npm list expo-image-picker`

### If permission is denied:
- On Android: Go to Settings > Apps > Your App > Permissions > Photos
- On iOS: Go to Settings > Your App > Photos > Allow Access

### If images are too large:
- The app automatically compresses images to 70% quality
- If you need smaller images, adjust the `quality` parameter in `create-log.js`

---

**Next Steps After Installation:**
1. ✅ Package installed
2. ✅ Development server restarted
3. ✅ Test photo upload in the app
4. ✅ Create a log with photos
5. ✅ Verify photos display in logs list
