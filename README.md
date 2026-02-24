# Beauty Salon Booking

A clean, modern booking experience for a beauty salon with admin management tools and Firebase-backed data.

## Highlights

- Bookings flow with CRUD support
- Admin dashboard and guarded routes
- Firebase Auth and Firestore integration
- Responsive UI with Bootstrap and React Bootstrap

## Tech Stack

- React + Vite
- Redux Toolkit
- React Router
- Firebase (Auth, Firestore)
- Bootstrap + Bootstrap Icons

## Getting Started

1. Install dependencies
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root
   ```bash
   VITE_API_KEY=your_api_key
   VITE_AUTH_DOMAIN=your_auth_domain
   VITE_PROJECT_ID=your_project_id
   VITE_STORAGE_BUCKET=your_storage_bucket
   VITE_MESSAGING_SENDER_ID=your_sender_id
   VITE_APP_ID=your_app_id
   ```
3. Start the dev server
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` - Start the dev server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint

## Project Structure

- `src/pages` - Page-level routes
- `src/components` - Reusable UI components
- `src/features` - Redux slices and feature logic
- `src/firebase.js` - Firebase setup

## Notes

- This project uses environment variables for Firebase config. Update `.env` before running locally.
- Add a screenshot or demo link here to make the README stand out even more.
