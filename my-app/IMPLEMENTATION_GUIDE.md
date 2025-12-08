# TCE Report-Logbook App - Implementation Guide

## 🎯 Overview

This React Native app (using Expo Router) provides a teacher portal for TCE with:
- ✅ Secure sign-in (Email/Password + Google OAuth)
- ✅ Teacher dashboard with user details
- ✅ Logs viewing page with search and filtering
- ✅ Navigation bar for easy page switching

## 📁 Project Structure

```
my-app/
├── app/
│   ├── index.js          # Login screen (entry point)
│   ├── teacher.js        # Teacher dashboard (shows user details)
│   └── logs.js           # Logs viewing page
├── components/
│   ├── Navigation.js     # Navigation bar component
│   └── GoogleSignInButton.js  # Google sign-in component
└── assets/
    └── tce_logo.png      # TCE logo
```

## 🔐 Authentication Flow

### 1. **Login Screen** (`app/index.js`)
- Checks if user is already logged in on mount
- If yes → redirects to `/teacher`
- If no → shows login form

**Two login methods:**
- **Email/Password**: Only accepts `@tce.edu` emails
- **Google OAuth**: Only accepts `@tce.edu` Google accounts

**What happens on successful login:**
1. Stores `userToken` in AsyncStorage
2. Stores `userData` (user profile) in AsyncStorage
3. Redirects to `/teacher` dashboard

### 2. **Teacher Dashboard** (`app/teacher.js`)
- Loads user data from AsyncStorage
- Displays user profile with:
  - Profile picture (or initials)
  - Full name
  - Email
  - Role
  - Department (if available)
  - Employee ID (if available)
  - Email verification status

**Quick Actions:**
- View All Logs → navigates to `/logs`
- Create New Report → placeholder (coming soon)
- Settings → placeholder (coming soon)
- Logout → clears AsyncStorage and returns to login

### 3. **Logs Page** (`app/logs.js`)
- Fetches logs from API: `GET http://10.11.231.23:5000/api/logs`
- If API fails → shows sample data for demonstration
- Features:
  - Search functionality (searches title, description, author, category)
  - Pull-to-refresh
  - Categorized logs with color-coded badges
  - Status indicators (Published/Draft)
  - Formatted dates

## 🧭 Navigation Component

The `Navigation.js` component provides a top navigation bar with:
- 🏠 Dashboard tab
- 📋 Logs tab
- Active state highlighting
- Icon-based navigation

**Usage:**
```jsx
import Navigation from '../components/Navigation';

<Navigation currentPage="dashboard" />  // or "logs"
```

## 🚀 How to Run

1. **Start the development server:**
   ```bash
   cd my-app
   npm start
   ```

2. **Run on Android:**
   ```bash
   npm run android
   ```

3. **Run on iOS:**
   ```bash
   npm run ios
   ```

## 🔧 Backend API Integration

The app expects these API endpoints:

### Login
```
POST http://10.11.231.23:5000/api/login
Body: { email: string, password: string }
Response: { success: boolean, token: string, user: object, error?: string }
```

### Get Logs
```
GET http://10.11.231.23:5000/api/logs
Headers: { Authorization: "Bearer <token>" }
Response: { success: boolean, logs: array }
```

**Log Object Structure:**
```javascript
{
  id: string,
  title: string,
  description: string,
  createdBy: string,
  createdAt: string (ISO date),
  category: string,  // e.g., "Meeting", "Report", "Circular"
  status: string     // "Published" or "Draft"
}
```

## 📝 User Data Structure

The app stores user data in AsyncStorage with this structure:

```javascript
{
  email: string,
  fullName: string,  // or "name" for Google users
  role: string,      // "teacher"
  department?: string,
  employeeId?: string,
  picture?: string,  // URL for Google profile picture
  verified_email?: boolean
}
```

## 🎨 Design Features

- **Modern UI**: Clean, professional design with cards and shadows
- **Color-coded categories**: Different colors for Meeting, Report, Circular, Event, Maintenance
- **Status badges**: Visual indicators for Published/Draft status
- **Responsive**: Works on different screen sizes
- **Loading states**: Shows spinners during data fetching
- **Empty states**: Friendly messages when no data is available

## 🔒 Security Features

1. **Email validation**: Only `@tce.edu` emails allowed
2. **Role checking**: Backend must return `role: "teacher"`
3. **Token-based auth**: JWT tokens stored securely in AsyncStorage
4. **Auto-logout**: Clears all stored data on logout

## 🐛 Troubleshooting

### Login not working?
- Check if backend is running at `http://10.11.231.23:5000`
- Verify email ends with `@tce.edu`
- Check console for error messages

### Logs not showing?
- The app shows sample data if API fails
- Check network connectivity
- Verify API endpoint is correct

### Navigation not working?
- Make sure you're using `expo-router` correctly
- Check that all route files exist in `app/` directory

## 📱 Testing

**Test Credentials** (if backend supports):
- Email: `teacher@tce.edu`
- Password: `your_password`

**Sample Data**: The logs page automatically shows sample data if the API is unavailable, so you can test the UI without a backend.

## 🎯 Next Steps

To enhance the app further, you can:

1. **Add more pages:**
   - Create Report page
   - Settings page
   - Profile editing

2. **Enhance logs:**
   - Add filtering by category
   - Add sorting options
   - Implement pagination

3. **Add features:**
   - Push notifications
   - Offline support
   - File attachments
   - Comments on logs

## 💡 Tips

- The app uses **Expo Router** for navigation (file-based routing)
- All routes are in the `app/` directory
- Shared components go in `components/`
- Use AsyncStorage for persistent data
- Follow the existing code style for consistency

---

**Need help?** Check the code comments in each file for detailed explanations!
