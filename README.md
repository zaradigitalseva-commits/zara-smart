# ZARA SMART

**हर सुविधा, एक ही जगह!**

A new, independent Next.js + Firebase project.

## Stack
- Next.js App Router
- Firebase Authentication (Google provider only)
- Cloud Firestore
- Vercel deployment

## Firebase project
- Project ID: `zara-smart`
- Web app nickname: `zara-smart`
- Firestore region: `asia-south1`
- Billing: Spark

The Firebase web config is public client configuration. Never commit service-account keys or private credentials.

## Current stage
- Responsive homepage and category discovery UI
- Google sign-in using Firebase popup
- Firestore initialized but client access remains denied by default
- Registration, owner dashboards, admin approvals, subscriptions, photo quotas, and live listings are not implemented yet

## Local development
```bash
npm install
npm run dev
```

## Before launch
1. Add the deployed domain to Firebase Authentication > Settings > Authorized domains.
2. Implement and test role-based Firestore rules before enabling any database reads/writes.
3. Set the correct admin identity securely; never trust a client-side email check alone.
4. Connect this repository to the existing `zara-smart` Vercel project without creating a duplicate.
