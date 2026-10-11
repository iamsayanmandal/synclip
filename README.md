# SynClip

SynClip is a high-performance, real-time clipboard synchronization utility engineered for seamless text sharing across desktop and mobile devices.

## Live Deployments

Access the live application directly:
- **Primary Domain**: [https://synclip.sayanmandal.in](https://synclip.sayanmandal.in)
- **Firebase Mirror**: [https://synclipboard.web.app](https://synclipboard.web.app)

## Overview

SynClip provides instant, encrypted-in-transit synchronization between connected clients through temporary 4-digit room codes. Built with React 19 and Firebase Realtime Database, it ensures low latency, instant session reconnection, and automatic resource expiration.

## Key Capabilities

- **Instant Device Pairing**: Connect devices using a 4-digit room code or scannable URL without requiring user accounts or authentication credentials.
- **Fast Session Reconnect**: Sessions automatically restore cached room configurations instantly upon tab reopen without blocking network spinners.
- **Bi-Directional Real-Time Sync**: Continuous synchronization powered by WebSockets and Firebase Realtime Database streams.
- **Automated Lifecycle Expiration**: Temporary rooms expire automatically after 24 hours, enforcing transient data lifecycle hygiene.
- **Security & Data Sanitization**: Strict database security rules validate payload length, types, and active room metadata before read/write operations.
- **Zero-Dependency Styling**: Engineered using modern, performant Vanilla CSS tokens with responsive layouts for desktop and mobile form factors.

## Architecture

```
Client A (Desktop) <──> Firebase Realtime Database <──> Client B (Mobile)
                             (WebSockets)
```

- **Frontend**: React 19, Vite, Vanilla CSS
- **Data Layer**: Firebase Realtime Database (modular SDK v12)
- **Hosting**: Firebase Hosting with Content Security Policy and HTTP security headers

## Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/iamsayanmandal/synclip.git
   cd synclip
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Populate `.env` with your Firebase project configuration credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

> **Security Note**: Never commit `.env` or production credentials to version control. The `.gitignore` file is pre-configured to exclude all environment files.

### Development Server

Start the local development server:
```bash
npm run dev
```

### Production Build

Compile and optimize assets for production:
```bash
npm run build
```

The optimized bundle will be generated in the `dist/` directory.

### Code Quality

Run the linter:
```bash
npm run lint
```

## Deployment

Deploy hosting and database security rules to Firebase:
```bash
npx firebase-tools deploy
```

## License

This project is licensed under the MIT License.

