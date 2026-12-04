# StudyOS Community Support — Firebase Setup Guide

StudyOS runs 100% offline in Guest Mode by default. To enable multi-user **Community Support** syncing, optional Google sign-in, and verified admin moderation:

## 1. Create a Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/) and create or select your project.
2. Enable **Authentication → Sign-in method → Google**.
3. Create a **Cloud Firestore** database.

## 2. Configure Web App Credentials
Add the following environment variables in `.env.local` (for local development) or your hosting provider's environment settings (e.g., Netlify / Vercel — never commit private secrets to git):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
# Optional if using a named Firestore database:
VITE_FIREBASE_DATABASE_ID=
```

## 3. Deploy Firestore Security Rules
Deploy the hardened `firestore.rules` file included in the project root:

```bash
firebase deploy --only firestore:rules
```

The rules ensure:
- `community_submissions` and `/private/contact` PII details are readable **only** by allowlisted admins or the authenticated submitter.
- Public listings (`community_public_listings`), opportunities (`community_opportunities`), volunteer activities (`community_volunteer_activities`), and historical records (`community_historical_records`) contain zero private phone numbers or addresses and require `published == true` for public reads.

## 4. Provision the Authorized Administrator
Because `community_admins` writes are locked from the client for security, add your admin document directly in **Firestore Console** or via Firebase Admin SDK:
- Collection: `community_admins`
- Document ID: `<your-firebase-auth-uid>` (found in Authentication → Users after signing in once)
- Fields:
  - `uid`: `"<your-firebase-auth-uid>"` (string)
  - `email`: `"your-admin@example.com"` (string)
  - `role`: `"admin"` (string)
  - `active`: `true` (boolean)
  - *(Optional)* Create `/test/connection` with `{ ok: true }` for connectivity verification.
