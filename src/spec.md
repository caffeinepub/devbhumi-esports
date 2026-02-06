# Specification

## Summary
**Goal:** Re-implement the DevBhumi Esports tournament platform on the Internet Computer with Internet Identity auth, Motoko backend enforcement, and a cohesive dark neon gaming UI.

**Planned changes:**
- Add Internet Identity sign-in/sign-out in the React app and use the authenticated principal for all protected actions.
- Implement Motoko user profiles and roles (Main Admin, Co-Admin, VIP, User) with server-side role assignment and enforcement.
- Build tournament CRUD (admin-only writes, public reads) with fields: name, game, description, prize pool, entry fee, max players, match time, room ID, room password, status, thumbnail; validate statuses (Upcoming/Live/Completed/Cancelled).
- Enforce backend-gated visibility for tournament room credentials (only admins or verified participants can receive them).
- Implement tournament entry registration with manual UPI payment proof image upload and statuses (Pending/Verified/Rejected), plus admin review/approve/reject UI.
- Apply VIP discounts to entry fee display and backend-recorded effective fee based on caller role.
- Create the “Mountain Palace” admin panel with tabs: Verification, Tournament Management, User Management (role assignment + active toggle), and Settings (announcement banner, UPI ID, social links, portal passwords, theme customization).
- Implement the Secret Portal System: hidden homepage entry → portal login; backend-stored password hashes; role-restricted routing for Admin/User/VIP portals.
- Build User Portal (profile + participation stats + entry history) and VIP Portal (gold-themed UI + VIP info/benefits including discounts).
- Add audit logging for sensitive admin actions and an admin UI to view recent immutable audit events.
- Apply a premium dark gaming theme (no blue/purple as primary accents), Orbitron-style headings, Inter-style body text, and an animated particle background effect.
- Add generated static UI assets (logo and hero background) under `frontend/public/assets/generated` and reference them directly in the UI.

**User-visible outcome:** Users can authenticate with Internet Identity, browse tournaments, join and upload UPI payment proof, and track entry status; admins can manage tournaments, verify payments, manage users/roles, configure settings, access role-gated portals, and review audit logs in a consistent dark neon UI.
