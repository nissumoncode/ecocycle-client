<div align="center">

# EcoCycle — Client

### A smarter, cleaner approach to waste management

A role-based web application that connects customers, collection operators, and administrators through one waste-management platform.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel)](https://vercel.com/)

**Live application:** https://ecocycle-client-site.vercel.app

</div>

---

## Overview

EcoCycle Client is the frontend application for the EcoCycle waste-management platform. It provides a responsive interface for customers to request waste collection, operators to manage assigned work, and administrators to oversee platform operations.

The application communicates with the EcoCycle Server through its REST API and uses Better Auth for authentication and session management.

## Application

| Resource               | URL                                                  |
| ---------------------- | ---------------------------------------------------- |
| Production application | https://ecocycle-client-site.vercel.app              |
| Backend API            | https://ecocycle-server-7ps0.onrender.com            |
| Backend health check   | https://ecocycle-server-7ps0.onrender.com/api/health |
| Client repository      | https://github.com/nissumoncode/ecocycle-client      |
| Server repository      | https://github.com/nissumoncode/ecocycle-server      |

## Key Features

### Public Website

- Public home page and platform information.
- Waste services and waste-category browsing.
- Category details and pricing information supplied by the backend.
- Contact functionality.
- Waste-management awareness content.
- AI Waste Management Assistant.

### Customer Workspace

- Customer dashboard and profile.
- Waste collection request submission and tracking.
- Collection and payment status visibility.
- Recycling-related information.
- In-app notifications.

### Operator Workspace

- Operator dashboard and profile.
- View and manage assigned collection requests.
- Record collection-related information.
- Access recycling workflow information.

### Administrator Workspace

- Administrative dashboard.
- User and operator management.
- Waste-category management.
- Collection-request oversight.
- Platform management features.

### User Experience

- Role-aware navigation and protected pages.
- Responsive layouts for desktop and mobile.
- Form validation and submission feedback.
- Loading, empty, and error states.
- Authentication-aware application flows.

## Technology

| Technology        | Role                                       |
| ----------------- | ------------------------------------------ |
| Next.js 16        | Application framework and routing          |
| React 19          | UI rendering                               |
| TypeScript        | Static typing                              |
| Tailwind CSS v4   | Styling                                    |
| Better Auth React | Authentication client and session handling |
| Stripe            | Payment experience                         |
| REST API          | Communication with the backend             |
| Vercel            | Hosting and deployment                     |

## Getting Started

### Prerequisites

- Node.js (use a version supported by the project dependencies)
- npm
- Git
- A running EcoCycle backend

### 1. Clone the repository

```bash
git clone https://github.com/nissumoncode/ecocycle-client.git
cd ecocycle-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

**Local development:**

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
```

**Vercel Production and Preview:**

```env
NEXT_PUBLIC_API_URL=https://ecocycle-server-7ps0.onrender.com/api
NEXT_PUBLIC_BETTER_AUTH_URL=https://ecocycle-server-7ps0.onrender.com
```

Configure the appropriate values for each Vercel environment. The local values should remain local; production values should point to the deployed backend.

> `NEXT_PUBLIC_` variables are exposed to the browser. Do not put passwords, private API keys, or server secrets in these variables.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Create a production build

```bash
npm run build
```

To run the production build locally:

```bash
npm run start
```

## Backend Connection

The client depends on the EcoCycle Server for application data and protected operations, including:

- Authentication and session management.
- User and role information.
- Waste categories and service areas.
- Collection requests and operator workflows.
- Recycling records.
- Payment operations.
- Notifications.
- AI assistant responses.

The production API base URL is:

```text
https://ecocycle-server-7ps0.onrender.com/api
```

## Authentication and Roles

EcoCycle uses Better Auth for authentication. The application supports these platform roles:

- `admin`
- `operator`
- `customer`

Role-specific pages and navigation are protected by the application’s authentication and authorization flows. The backend remains responsible for enforcing authorization on API requests.

## Deployment

The client is deployed on **Vercel** and is connected to the GitHub repository.

Typical deployment flow:

1. Commit and push the intended changes to GitHub.
2. Vercel builds the application.
3. Review the deployment result.
4. Verify the deployed application and its connection to the production API.

Production URL: https://ecocycle-client-site.vercel.app

## Development Notes

- Keep role boundaries and protected routes intact.
- Keep API communication consistent with the server contract.
- Never commit `.env.local` or other secret-bearing files.
- Preserve loading, error, and empty states when adding features.
- Prefer focused changes that fit the existing project architecture.

## Related Project

**EcoCycle Server:** https://github.com/nissumoncode/ecocycle-server

---

<div align="center">

**EcoCycle — Building cleaner communities through smarter waste management.**

</div>
