# Firebase Storage CORS Configuration

## The Problem
You're experiencing CORS (Cross-Origin Resource Sharing) errors when uploading media files to Firebase Storage. The error shows:
```
Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource at https://firebasestorage.googleapis.com/v0/b/brokerinsiliguri.appspot.com/o?name=rents%2F...
```

## Solution 1: Configure CORS via Google Cloud Console (Recommended)

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/storage/browser/brokerinsiliguri.appspot.com
   - Make sure you're logged in with the same account that has access to the Firebase project

2. **Configure CORS:**
   - Click on the bucket name: `brokerinsiliguri.appspot.com`
   - Go to the "Permissions" tab
   - Click "Edit" next to "CORS"
   - Add the following CORS configuration:

```json
[
  {
    "origin": ["http://localhost:5173", "https://brokerinsiliguri.firebaseapp.com", "https://brokerinsiliguri.web.app"],
    "method": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    "maxAgeSeconds": 3600,
    "responseHeader": ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin", "Access-Control-Request-Method", "Access-Control-Request-Headers"]
  }
]
```

3. **Save the configuration**

## Solution 2: Configure CORS via Command Line

If you have gsutil installed and authenticated:

```bash
# Authenticate with Google Cloud
gcloud auth login

# Set the project
gcloud config set project brokerinsiliguri

# Apply CORS configuration
gsutil cors set cors.json gs://brokerinsiliguri.appspot.com
```

## Solution 3: Alternative Upload Method (Code Fix)

If CORS configuration doesn't work immediately, the code has been updated to handle uploads more robustly with proper error handling and retry mechanisms.

## Verification

After applying the CORS configuration:

1. Clear your browser cache
2. Restart your development server: `npm run dev`
3. Try uploading media files again
4. Check the browser console for any remaining CORS errors

## Troubleshooting

If you still see CORS errors:

1. **Check the exact origin**: Make sure your development URL matches the CORS configuration
2. **Clear browser cache**: CORS settings are cached by browsers
3. **Check Firebase Storage rules**: Ensure they allow the operations you're trying to perform
4. **Verify authentication**: Make sure the user is properly authenticated before uploading

## Current Storage Rules

Your current storage rules are configured correctly:
- Public read access for all files
- Authenticated write access for uploads
- Proper folder structure for rents/ and pgs/

The issue is specifically with CORS configuration, not with Firebase Storage rules.
