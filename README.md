# PulseHub

PulseHub is a full-stack doctor appointment booking platform. Patients can find doctors and manage appointments, while doctors and administrators use a separate care portal to manage their work.

## Project at a glance

| App | Location | Purpose |
| --- | --- | --- |
| Patient website | `frontend/` | Browse doctors, create an account, book appointments, and manage a profile |
| Admin and doctor portal | `admin/` | Role-based login, dashboards, doctor management, appointments, and doctor profiles |
| REST API | `backend/` | Authentication, doctor and appointment data, image uploads, and payment orders |

### Main capabilities

- **Patients:** register and log in, search and filter the doctor directory, book or cancel appointments, view and refresh appointment history, update profile details, and pay through Razorpay. Paid cancellations show the refund status and expected processing time. User-only EmailJS notifications can be sent for account creation, booking, successful payment, cancellation, and processed refunds.
- **Doctors:** log in to a dedicated dashboard, switch between the Welcome screen and an API-powered overview of earnings, appointments, patients, and recent visits; manage appointments, update their profile, or delete their own profile.
- **Administrators:** switch between the Welcome screen and an API-powered clinic overview; browse a searchable patient directory and each patient’s appointment history; review refund-pending paid cancellations and mark refunds successful after issuing them through the payment provider; add or delete doctor profiles, manage availability, and review or cancel appointments.
- **Responsive interfaces:** patient website and care portal layouts adapt to desktop and mobile screens.

## Technology

- React 18, React Router, and Vite for both web apps
- Axios for API requests
- Node.js and Express for the REST API
- MongoDB with Mongoose for application data
- JWT for role-specific authentication
- Cloudinary for image uploads
- Razorpay for appointment payments
- EmailJS Node.js SDK for transactional user email notifications

## Repository layout

```text
.
├── admin/                 # Admin and doctor portal (React + Vite)
├── backend/               # Express API
│   ├── config/            # MongoDB and Cloudinary setup
│   ├── controllers/       # API behavior
│   ├── middlewares/       # Authentication and upload middleware
│   ├── models/            # Mongoose models
│   ├── routes/            # API route definitions
│   └── services/          # Email notification delivery
└── frontend/              # Patient website (React + Vite)
    └── src/
        ├── components/    # Shared UI, including navigation and footer
        ├── context/       # Patient app state and API access
        └── pages/         # Patient-facing routes
```

## Requirements

- Node.js 18 or newer and npm
- A MongoDB instance (local or MongoDB Atlas)
- Cloudinary credentials for image uploads
- Razorpay test or live credentials to enable payments
- An EmailJS account and connected email service to send user notifications

## Configuration

Create the environment files below. Replace every placeholder with your own values; do not commit real credentials.

### Backend: `backend/.env`

```dotenv
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password

CLOUDINARY_NAME=your-cloudinary-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_SECRET_KEY=your-cloudinary-secret

RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your-razorpay-test-secret
CURRENCY=INR

EMAILJS_SERVICE_ID=your_emailjs_service_id
EMAILJS_PUBLIC_KEY=your_emailjs_public_key
EMAILJS_PRIVATE_KEY=your_emailjs_private_key
EMAILJS_TEMPLATE_USER_WELCOME=your_welcome_template_id
EMAILJS_TEMPLATE_APPOINTMENT_UPDATE=your_appointment_update_template_id
FRONTEND_URL=http://localhost:5173
SUPPORT_EMAIL=support@example.com
```

The backend appends `/prescripto` to `MONGODB_URI`, so provide the MongoDB connection base without a database name, trailing slash, or URI query parameters. The admin portal uses the configured `ADMIN_EMAIL` and `ADMIN_PASSWORD` for administrator login. Use credentials from the same Razorpay mode (test or live) in the backend and frontend.

EmailJS variables are server-side only and must be configured on the backend deployment. In EmailJS, connect an email service and enable API requests from non-browser applications under **Account > Security**. Create two templates: a welcome template and a reusable appointment-update template. Set each template's **To Email** to `{{to_email}}`; the sender should use your connected service and the brand name `PulseHub`. Email delivery is scheduled without delaying user actions. Missing EmailJS configuration or a delivery failure is logged by the backend and does not undo account creation, booking, payment, cancellation, or refund status updates.

Both templates receive `to_email`, `to_name`, `app_name`, `frontend_url`, and `support_email`. The welcome template also receives `login_url`. The appointment-update template receives `email_subject`, `notification_type`, `notification_title`, `notification_message`, `appointment_id`, `doctor_name`, `doctor_speciality`, `doctor_address`, `appointment_date`, `appointment_time`, `consultation_fee`, `currency`, `appointment_status`, `payment_status`, `payment_reference`, `refund_status`, `refund_amount`, and `refund_timeline`.

| Template | Backend environment variable | Used for |
| --- | --- | --- |
| Welcome / Account created | `EMAILJS_TEMPLATE_USER_WELCOME` | New user account |
| Appointment update | `EMAILJS_TEMPLATE_APPOINTMENT_UPDATE` | Booking, successful payment, user cancellation, and processed refund |

### Patient website: `frontend/.env`

```dotenv
VITE_BACKEND_URL=http://localhost:4000
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

### Admin and doctor portal: `admin/.env`

```dotenv
VITE_BACKEND_URL=http://localhost:4000
```

Vite exposes variables prefixed with `VITE_` to browser code. Only put public configuration, such as the Razorpay key ID, in these files. Keep `RAZORPAY_KEY_SECRET`, `JWT_SECRET`, Cloudinary secrets, and admin credentials in the backend environment only. Restart the Vite dev server after changing an environment file.

## Run locally

Install dependencies and start each app in its own terminal from the repository root.

### 1. Start the API

```bash
cd backend
npm install
npm run server
```

The API listens on `http://localhost:4000` by default. `npm start` starts it with Node.js without the development file watcher.

### 2. Start the patient website

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

Open `http://localhost:5173`.

### 3. Start the admin and doctor portal

```bash
cd admin
npm install
npm run dev -- --port 5174
```

Open `http://localhost:5174`. The login page serves both administrator and doctor accounts. An administrator can add doctor profiles through the portal.

## Useful commands

Run these commands from the corresponding app directory (`frontend/` or `admin/`):

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

Backend commands from `backend/`:

| Command | Description |
| --- | --- |
| `npm run server` | Start the API with Nodemon |
| `npm start` | Start the API with Node.js |

The backend package does not currently have an automated test suite configured.

## API overview

All API routes use the `/api` prefix. The backend health check is `GET /`.

### Patient routes: `/api/user`

- `POST /register`, `POST /login`
- `GET /get-profile`, `POST /update-profile`
- `POST /book-appointment`, `GET /appointments`, `POST /cancel-appointment`
- `POST /payment-razorpay`, `POST /verifyRazorpay`

### Doctor routes: `/api/doctor`

- `GET /list`, `POST /login`
- `GET /appointments`, `POST /complete-appointment`, `POST /cancel-appointment`
- `GET /dashboard`, `GET /profile`, `POST /update-profile`, `DELETE /profile`

### Administrator routes: `/api/admin`

- `POST /login`, `POST /add-doctor`, `POST /all-doctors`, `POST /delete-doctor`
- `POST /change-availability`
- `GET /appointments`, `POST /cancel-appointment`, `GET /dashboard`

Most routes other than login and the public doctor list require the corresponding role's login token. See `backend/routes/` and `backend/middlewares/` for the authorization behavior.

Deleting a doctor removes the profile from the doctor collection and public directory. Existing appointment history is retained.

## Production builds

Build the two web apps independently:

```bash
cd frontend
npm run build

cd ../admin
npm run build
```

Each build writes static assets to that app's `dist/` directory. Deploy the patient website, care portal, and backend with their respective environment variables configured. The backend also includes a `vercel.json` deployment configuration.

## Troubleshooting

- **Doctor directory is empty or unavailable:** confirm the API is running, `VITE_BACKEND_URL` is correct, and MongoDB is reachable.
- **Image uploads fail:** check the backend Cloudinary credentials.
- **Payments cannot be started or verified:** confirm the Razorpay key ID and secret are configured and belong to the same test/live account.
- **Admin login fails:** use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `backend/.env`.
- **Environment changes have no effect:** restart the affected backend or Vite process.
