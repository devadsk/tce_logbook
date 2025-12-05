# URGENT: Restart Instructions to Fix Errors

## 🔴 Current Situation
- ✅ Code changes are saved
- ❌ Backend server NOT restarted (still using old 100kb limit)
- ❌ Metro bundler cached old code (still showing deprecation warnings)

## 📋 Step-by-Step Fix

### Step 1: Restart Backend Server

1. **Open a NEW terminal** (or find the one running the backend)
   - Look for a terminal showing "Server running on port 5000"

2. **Stop the backend:**
   - Press `Ctrl + C` in that terminal

3. **Navigate to backend folder:**
   ```bash
   cd E:\Logbook\backend
   ```

4. **Start the server:**
   ```bash
   node server.js
   ```

5. **Verify it's running:**
   You should see:
   ```
   ✅ MongoDB connected
   Server running on port 5000
   ```

### Step 2: Clear Metro Bundler Cache & Reload

In the terminal where Expo is running (Process ID: 9516):

1. **Press `Shift + R`** to reload and clear cache
   
   OR

2. **Stop and restart with cache clear:**
   - Press `Ctrl + C` to stop
   - Run:
   ```bash
   npx expo start --clear
   ```

### Step 3: Reload the App

After Metro restarts:
- **Press `r`** in the Expo terminal to reload the app

OR

- **Shake your phone** and tap "Reload"

---

## ✅ Verification Checklist

After restarting everything:

- [ ] Backend terminal shows "Server running on port 5000"
- [ ] Metro bundler restarted with `--clear` flag
- [ ] App reloaded on your device
- [ ] No more deprecation warnings in terminal
- [ ] Can create log without JSON parse error
- [ ] Photos upload successfully

---

## 🎯 Expected Terminal Output

### Backend Terminal:
```
✅ MongoDB connected
Server running on port 5000
```

### Expo Terminal (after reload):
```
iOS Bundled [time]ms node_modules\expo-router\entry.js
```
**NO deprecation warnings!**
**NO JSON parse errors!**

---

## 🆘 If Still Not Working

### Check 1: Backend Server
```bash
# In a new terminal, test if backend is running:
curl http://localhost:5000/api/logs
```

### Check 2: Metro Cache
```bash
# Force clear all caches:
cd E:\Logbook\my-app
npx expo start --clear --reset-cache
```

### Check 3: Verify Code Changes
- Open `backend/server.js` - Line 11 should say `{ limit: '50mb' }`
- Open `my-app/app/create-log.js` - Line 68 should say `mediaTypes: ['images']`

---

## 📝 Quick Commands Summary

```bash
# Terminal 1 - Backend
cd E:\Logbook\backend
node server.js

# Terminal 2 - Frontend  
cd E:\Logbook\my-app
npx expo start --clear
```

Then press `r` to reload the app.

---

**Status:** Ready to restart! Follow steps above. 🚀
