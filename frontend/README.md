# PulseHub Patient Website

This folder contains the patient-facing PulseHub website, built with React and Vite. Patients can find doctors, create an account, book and manage appointments, and update their profile.

For the full system architecture, backend setup, and API overview, see the [root project README](../README.md).

## Features

- Browse doctors and filter by speciality or search term
- Register and log in as a patient
- Book, view, and cancel appointments
- Pay for appointments using Razorpay
- View and update patient profile details
- Responsive pages with loading, error, and notification states

## Routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/doctors` | Doctor directory |
| `/doctors/:speciality` | Directory filtered by speciality |
| `/login` | Patient login and account creation |
| `/appointment/:docId` | Book an appointment with a doctor |
| `/my-appointments` | Patient appointment list |
| `/my-profile` | Patient profile |
| `/about` | About PulseHub |
| `/contact` | Contact information |

Unknown routes show the not-found page.

## Requirements

- Node.js 18 or newer and npm
- The PulseHub backend running locally or deployed
- Razorpay credentials to enable appointment payments

## Configuration

Create `frontend/.env`:

```dotenv
VITE_BACKEND_URL=http://localhost:4000
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

`VITE_BACKEND_URL` is the base URL of the API. `VITE_RAZORPAY_KEY_ID` is the public Razorpay key ID used by the browser. Never put the Razorpay secret, JWT secret, or other private credentials in this file; configure those on the backend instead. Restart Vite after changing environment variables.

## Run locally

Start the backend first, then from this directory run:

```bash
npm install
npm run dev -- --port 5173
```

Open `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

The doctor directory and account features need a reachable backend and configured database. Payment flow also requires matching Razorpay test/live credentials on the frontend and backend.
