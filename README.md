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

## Implemented
- Responsive homepage and Firestore-backed active category discovery.
- Google sign-in.
- Business application form. Applications are stored in `businessApplications` with authenticated owner's UID and pending status.
- WhatsApp notification link after successful registration, with an on-page fallback if a browser blocks the new tab.
- Super Admin category management.
- Super Admin application review (approve/reject). Approval creates a corresponding LIVE business profile and stores the subscription expiry.
- Public LIVE business directory with category filter and text search.
- Public individual business profile pages.
- Google-authenticated owner dashboard with owner-scoped business selection and editable About, WhatsApp, opening hours, website and Facebook fields.
- Admin business and subscription read-only views.
- Firestore rules for categories, applications and businesses, including owner-scoped access.

## Subscription expiry behavior
- Public directory queries only return LIVE businesses whose `expiresAt` is later than the current Firestore timestamp.
- Firestore rules independently deny public reads of expired or expiry-missing business documents. Owners can still read their own records and Super Admins can manage all records.
- Individual public profile pages also check expiry before rendering.
- The business document's stored `status` is not automatically rewritten to `expired`; public access is blocked at read time. Admin and owner interfaces derive expiry from the saved timestamp.
- Renewal/payment processing and automatic warning notifications are not implemented yet.

## Not implemented yet
- Secure image/logo/banner/gallery upload. Firebase Storage has not been enabled; do not enable a paid plan without explicit approval.
- Payment verification, renewal submission, invoice/receipt generation and automated two-day expiry reminders.
- Owner-managed services/products/offers, appointment booking and customer bills/history.
- Nearby search, geolocation, map/directions and area/distance filtering.
- Ambulance dispatch, complaints, notifications, reports and admin activity log.
- Automated server-side status synchronization. No paid Cloud Functions or scheduled jobs are configured.

Admin dashboard modules marked “अगला चरण” are placeholders, not working features. Do not present them as complete.

## Firestore security rules
The source of truth in this repository is `firestore.rules`. Committing this file to GitHub does **not** publish it to Firebase.

To publish manually:
1. Open [Firebase Console — Firestore Rules](https://console.firebase.google.com/project/zara-smart/firestore/rules).
2. Select the `zara-smart` project and Firestore database.
3. Replace the Rules editor contents with the complete `firestore.rules` file from the intended release branch.
4. Click **Publish**.
5. Test as a normal signed-in user and as each authorized Super Admin. Confirm a user cannot read another owner's application/business or update approval fields.

Publication status cannot be verified from this repository. The rules update must be published in Firebase Console before relying on the new expiry enforcement in production.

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
2. Publish and test the reviewed Firestore rules in Firebase Console; GitHub commits alone do not deploy rules.
3. Confirm the Vercel project is connected to this repository and deploys the intended release commit to Production.
4. Test Google login, category reads, registration, WhatsApp fallback, admin approval, owner profile editing, public LIVE listings, expiry denial and cross-user data isolation.
5. Keep Firebase on Spark unless a paid feature is explicitly reviewed and approved.
