# Firebase Setup Guide for Siliguri Rent & PG Finder

## 🔥 Firebase Project Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or "Create a project"
3. Enter project name: `brokerinsiliguri` (or your preferred name)
4. Enable Google Analytics (optional)
5. Create project

### 2. Enable Authentication

#### Email/Password Authentication
1. Go to **Authentication** > **Sign-in method**
2. Click on **Email/Password** provider
3. Enable **Email/Password**
4. Click **Save**

#### Google Authentication (OAuth)
1. Go to **Authentication** > **Sign-in method** 
2. Click on **Google** provider
3. Enable Google sign-in
4. Set project support email (your Gmail)
5. Add authorized domains:
   - `localhost` (for development)
   - Your production domain
   - `yourdomain.com` (when deploying)
6. Click **Save**

### 3. Setup Firestore Database
1. Go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (we'll add security rules later)
4. Select location (choose closest to your users)
5. Click **Done**

### 4. Setup Storage
1. Go to **Storage**
2. Click **Get started**
3. Choose **Start in test mode**
4. Select same location as Firestore
5. Click **Done**

### 5. Get Firebase Configuration
1. Go to **Project settings** (⚙️ icon)
2. Scroll down to **Your apps**
3. Click **Web app** icon (`</>`)
4. Register app name: `siliguri-rent-finder`
5. Copy the configuration object
6. Update your `.env` file with these values:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 👤 Admin User Setup

### Method 1: Email/Password Admin
1. Start your development server: `npm run dev`
2. Go to `http://localhost:5174/admin/login`
3. Use the "Fill Demo Credentials" button
4. This creates an admin user with:
   - Email: `admin@siligurirents.com`
   - Password: `admin123`

### Method 2: Google OAuth Admin
1. **Enable Google OAuth** (follow steps above)
2. Go to `http://localhost:5174/admin/login`
3. Click **"Continue with Google"**
4. Sign in with your Gmail account
5. **Important**: The user will be created with `role: 'user'` by default
6. **Set Admin Role** in Firebase Console:
   
   a. Go to **Authentication** > **Users**
   b. Find your Google account and copy the **User UID**
   c. Go to **Firestore Database** > **users** collection
   d. Find document with your UID
   e. Edit the document:
   ```json
   {
     "role": "admin",  // Change from "user" to "admin"
     "name": "Your Name",
     "email": "your@gmail.com",
     // ... other fields
   }
   ```
   f. Save changes

7. **Try logging in again** - you should now have admin access!

## 🔒 Security Rules Setup

### Deploy Firestore Rules
```bash
firebase deploy --only firestore:rules
```

### Deploy Storage Rules  
```bash
firebase deploy --only storage
```

## 🚀 Hosting Setup

### Initialize Firebase Hosting
```bash
firebase init hosting
```

Select:
- Use existing project
- Public directory: `dist`
- Single-page app: `Yes`
- Don't overwrite index.html

### Deploy to Hosting
```bash
npm run build
firebase deploy --only hosting
```

## 🔧 Development Tips

### Test Google OAuth Locally
1. Make sure your Firebase project has `localhost` in authorized domains
2. Use `http://localhost:5174` (not `127.0.0.1`)
3. Check browser console for any CORS errors

### Common Issues

**"Popup blocked" error:**
- Allow popups in your browser
- Try different browser if issue persists

**"Domain not authorized" error:**
- Add your domain to Firebase Console > Authentication > Settings > Authorized domains

**"Admin access required" error:**
- Make sure you set `role: "admin"` in Firestore for your user document

## 📊 Database Structure

Your Firestore will have these collections:

```
users/
  - {uid}: { name, email, role, createdAt, ... }

rents/
  - {rentId}: { title, location, rent, amenities, ... }

pgs/  
  - {pgId}: { title, pgType, roomOptions, mealPlan, ... }

leads/
  - {leadId}: { name, phone, email, status, ... }

user_registrations/
  - {registrationId}: { name, email, preferences, ... }
```

## 📞 Support

If you encounter issues:
1. Check Firebase Console for authentication logs
2. Check browser developer console for errors
3. Verify all configuration steps above
4. Make sure billing is enabled for Firebase project (for production)

---

**Happy coding! 🚀**