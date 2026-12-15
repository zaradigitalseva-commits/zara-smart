# ZARA SMART

**हर सुविधा, एक ही जगह!**

ZARA SMART is an independent, mobile-first Next.js + Firebase city-directory project.

## Technology
- Next.js 15 App Router, React 19, TypeScript
- Firebase Authentication (Google provider)
- Cloud Firestore
- Vercel deployment

## Firebase project
- Project ID: `zara-smart`
- Web app nickname: `zara-smart`
- Firestore region: `asia-south1`
- Billing plan: Spark

The Firebase web configuration in `lib/firebase.ts` is public client configuration. Never commit service-account keys, private credentials, or Admin SDK secrets.

## Implemented today
- Responsive homepage and Firestore-backed active category discovery.
- Google sign-in.
- Business application form. Applications are stored in `businessApplications` with the authenticated owner's UID and pending status.
- WhatsApp notification link after successful registration, with an on-page fallback if a browser blocks the new tab.
- Super Admin category management.
- Super Admin application review (approve/reject) and read-only application/subscription views.
- Firestore rules for categories and business applications, including owner-scoped reads and Super Admin-only review writes.

## Not implemented yet
- Owner dashboard and owner-editable business profile collection.
- Public LIVE business directory and individual business mini-sites.
- Secure image uploads, payments, subscription renewal processing, customer bills, ambulance dispatch, complaints, notifications, reports, and activity logs.
- Separate Firestore rules for future owner profile, service, product, bill, and other collections. Do not create these collections until their data model and access rules are designed together.

An approved application is **not** automatically a public LIVE business website. The current approval flow records application approval and subscription dates only.

## Firestore security rules
The source of truth in this repository is `firestore.rules`. Committing this file to GitHub does **not** publish it to Firebase.

To publish manually:
1. Open [Firebase Console — Firestore Rules](https://console.firebase.google.com/project/zara-smart/firestore/rules).
2. Select the `zara-smart` project and Firestore database.
3. Replace the Rules editor contents with the complete `firestore.rules` file from the current `main` branch.
4. Click **Publish**.
5. Test as a normal signed-in user and as each authorized Super Admin. Confirm a user cannot read another owner's application or update approval fields.

Publication status is not verifiable from this repository; verify it in Firebase Console after every rules change.

## Authorized Super Admin accounts
- `zaradigitalseva@gmail.com`
- `ngogrant454@gmail.com`

The UI email check is only for navigation and display. Firestore Rules independently enforce Super Admin access. Never rely on client-side checks as the security boundary.

## Local development
```bash
npm install
npm run dev
```

Type-check the project:
```bash
npm run typecheck
```

Create a production build:
```bash
npm run build
```

## Deployment checklist
1. Add the production domain to Firebase Authentication → Settings → Authorized domains.
2. Publish the reviewed Firestore rules in Firebase Console; GitHub commits alone do not deploy rules.
3. Confirm the Vercel project is connected to this repository and deploys the intended `main` commit to Production.
4. Test Google login, category reads, registration, WhatsApp fallback, admin approval, and cross-user data isolation.
5. Keep Firebase on Spark unless a paid feature is explicitly reviewed and approved.
