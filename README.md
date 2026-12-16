# SpiceCraft — Restaurant Management & Offline Food Ordering System

A complete, full-stack restaurant management and offline-payment food ordering platform built with **React**, **Express.js**, **Node.js**, **MongoDB**, **Cloudinary**, and **Recharts**.

## Key Architecture Highlights

1. **Completely Separate User & Admin Portals**
   - `/` — Main Welcome Page with two distinct login buttons (`USER LOGIN` and `ADMIN LOGIN`).
   - `/user/login` & `/user/signup` — Dedicated Customer portal with warm hospitality UI. Redirects to `/user/home`.
   - `/admin/login` — Dedicated Administrator portal with separate dark operations UI. Redirects to `/admin/dashboard`.
   - Admin accounts cannot be created via public signup; they are provisioned via `backend/scripts/createAdmin.js` or initial environment setup.

2. **Role-Based Authorization**
   - JWT authentication + strict backend middleware (`protect` + `authorize('USER')` / `authorize('ADMIN')`).
   - Normal users cannot access `/admin/*` routes or `/api/admin/*` APIs.
   - Admins cannot access `/user/*` routes or `/api/user/*` APIs.

3. **Offline Payment Only**
   - Both Takeaway and Dine-in orders use **Pay at Restaurant Counter**.
   - Admins manage bill status (`Paid` / `Unpaid`) and record actual cash collected.

4. **Atomic Dine-In Table Reservations**
   - Prevents two customers from reserving the same table simultaneously using atomic MongoDB updates.

## Setup & Running Locally

1. Copy `.env.example` to `.env` and configure your MongoDB URI, JWT secret, admin credentials, and optional Cloudinary credentials.
2. Install dependencies:
   ```bash
   npm install
   npm --prefix backend install
   npm --prefix frontend install
   ```
3. Provision or update an Admin account securely:
   ```bash
   npm run seed:admin
   ```
4. Start both backend & frontend in development mode:
   ```bash
   npm run dev
   ```
5. Run automated acceptance tests (verifies all 10 acceptance scenarios):
   ```bash
   npm run test:acceptance
   ```
