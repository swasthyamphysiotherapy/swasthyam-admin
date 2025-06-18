# Physiotherapy Clinic Admin Panel

A comprehensive admin panel for managing a physiotherapy clinic built with Next.js, TypeScript, and Material UI.

## Features

- **Authentication**: Secure login system for staff members with Firebase
- **Dashboard**: Overview of key metrics and statistics
- **Patient Management**: Register and manage patient information
- **Appointment Scheduling**: Book and manage appointments
- **Staff Management**: Add and manage clinic staff with role-based permissions

## Getting Started

### Prerequisites

- Node.js 16.x or later
- npm or yarn
- Firebase project

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

3. Set up Firebase:
   - Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Add a web app to your Firebase project and get the configuration

4. Create a `.env.local` file in the root directory and add your Firebase configuration:

```
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=YOUR_MEASUREMENT_ID
```

5. Complete the initial setup by creating an admin account at `/setup`

## Project Structure

- `src/app`: Next.js App Router pages
- `src/components`: Reusable React components
- `src/firebase`: Firebase configuration and authentication
- `src/theme`: Material UI theme customization

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
