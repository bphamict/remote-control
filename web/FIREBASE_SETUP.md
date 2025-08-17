# Firebase Setup Instructions

## Prerequisites

- Google account
- Firebase project

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name (e.g., "remote-control-app")
4. Follow the setup wizard

## Step 2: Enable Authentication

1. In your Firebase project console, go to **Authentication**
2. Click "Get started"
3. Go to **Sign-in method** tab
4. Enable the following providers:
   - **Email/Password**: Click on it and toggle "Enable"
   - **Google**: Click on it, toggle "Enable", and add your project's support email

## Step 3: Enable Realtime Database

1. In your Firebase project console, go to **Realtime Database**
2. Click "Create Database"
3. Choose a location for your database (select closest to your users)
4. Start in **test mode** for development (you can change security rules later)
5. Your database will be created with a URL like: `https://your-project-id-default-rtdb.firebaseio.com/`

## Step 4: Get Firebase Configuration

1. Go to **Project settings** (gear icon)
2. Scroll down to "Your apps" section
3. Click "Add app" and select web (</>) icon
4. Register your app with a name
5. Copy the Firebase configuration object

## Step 5: Configure Environment Variables

1. Copy the environment template file:

   ```bash
   cp env.example .env.local
   ```

2. Open `.env.local` and replace the example values with your actual Firebase configuration:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com/
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_actual_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_actual_app_id
```

**Note:** You can also find a complete template with detailed instructions in the `env.example` file.

## Step 6: Configure Google Sign-In (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your Firebase project
3. Go to **APIs & Services** → **Credentials**
4. Find the OAuth 2.0 client ID created by Firebase
5. Add your domain to authorized origins:
   - `http://localhost:3000` (for development)
   - Your production domain

## Step 7: Test the Application

1. Start your development server: `npm run dev`
2. Open http://localhost:3000
3. Try creating an account with email/password
4. Try signing in with Google (if configured)
5. Navigate to "Manage Devices" to test real-time device management
6. Add, edit, and delete devices to see real-time updates
7. Check Firebase Console > Realtime Database to see your data

## Security Notes

- Never commit your `.env.local` file to version control
- Use Firebase Security Rules to protect your data
- Enable App Check in production for additional security

## Troubleshooting

### Common Issues:

1. **"Firebase: Error (auth/configuration-not-found)"**
   - Check your environment variables are correctly set
   - Ensure you've added the web app to your Firebase project

2. **Google Sign-In not working**
   - Verify your OAuth configuration in Google Cloud Console
   - Check that your domain is in authorized origins

3. **"Firebase: Error (auth/invalid-api-key)"**
   - Double-check your API key in `.env.local`
   - Ensure the API key hasn't been regenerated

For more help, check the [Firebase Documentation](https://firebase.google.com/docs/auth).
