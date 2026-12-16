# ZARA SMART

**हर सुविधा, एक ही जगह!**

ZARA SMART is an independent, mobile-first city directory built with Next.js and Firebase.

## Technology and infrastructure
- Next.js 15 App Router, React 19, TypeScript
- Firebase Authentication with Google sign-in
- Cloud Firestore; Firebase project: `zara-smart`, region: `asia-south1`
- Firebase Spark plan; paid services are not enabled by this project configuration
- Vercel deployment

## Implemented features
- Responsive homepage and Firestore-backed active category discovery.
- Google sign-in for business owners and Super Admins.
- Business registration saved to `businessApplications`, with owner UID/email, pending status and timestamps.
- WhatsApp notification link to the administrator after registration, including a manual fallback link if the browser blocks the new tab.
- Super Admin category management.
- Super Admin application review. Approval creates a corresponding LIVE record in `businesses` with an expiry timestamp.
- Public LIVE business directory with category filtering and text search.
- Individual public business profile pages.
- Owner dashboard scoped to the signed-in owner's businesses. Owners can edit About, WhatsApp, opening hours, website and Facebook details.
- Subscription overview and manual Admin renewal. Early renewal adds days to the later of the current expiry or the current time. No payment, UPI, UTR or receipt workflow is included in the website.
- Firestore rules in `firestore.rules` protect categories, applications and business records. Public business reads require LIVE status and a future expiry; owners can read their own records and edit only approved profile fields.

## Known gaps / not yet implemented
- Automated subscription reminders and scheduled expiry status synchronization. No in-app payment, UPI, UTR or receipt workflow is intended.
- Automatic renewal reminders before expiry and scheduled status synchronization. Public reads are blocked by expiry checks, but the stored status field is not automatically changed to `expired`.
- Secure logo, cover, gallery and service-photo uploads. Firebase Storage has not been configured.
- Owner-managed services, products, offers, appointments and customer records.
- Customer bills and purchase history.
- City/area/distance filters, geolocation-based nearby search and map navigation.
- Ambulance dispatch/driver management, customer complaints, push notifications, reports and admin activity log.
- Full settings and role-management interface.
- Automated tests for Firestore Rules and end-to-end user journeys.

Admin dashboard modules that are marked as upcoming are placeholders; do not treat them as operational until their routes and data workflows are implemented.

## Firestore security rules
The source of truth is `firestore.rules` on the repository's `main` branch. A GitHub commit does **not** publish rules to Firebase automatically.

To publish manually:
1. Open [Firebase Console — Firestore Rules](https://console.firebase.google.com/project/zara-smart/firestore/rules).
2. Select the `zara-smart` project and Firestore database.
3. Review the complete `firestore.rules` file from `main`.
4. Paste the reviewed rules into the Rules editor and click **Publish**.
5. Test as an unauthenticated visitor, a normal owner, another owner's account, and each authorized Super Admin.

Publication status must be confirmed in Firebase Console. Do not assume that a GitHub update has deployed to Firebase.

## Authorized Super Admin accounts
- `zaradigitalseva@gmail.com`
- `ngogrant454@gmail.com`

Client-side email checks only control the interface. Firestore Rules independently enforce access.

## Local development
```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Deployment and safety checklist
1. Add the production domain to Firebase Authentication's authorized domains.
2. Publish and test the reviewed Firestore rules in Firebase Console.
3. Confirm Vercel Production deploys the intended GitHub `main` commit.
4. Test registration, WhatsApp fallback, approval, owner profile edits, public expiry blocking and Admin manual renewal.
5. Keep Firebase on Spark unless a paid feature is explicitly reviewed and approved.
