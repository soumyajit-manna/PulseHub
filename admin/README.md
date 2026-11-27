# PulseHub Admin and Doctor Portal

This Vite application contains the shared login and role-based portal for administrators and doctors. Administrators can manage doctors and appointments; doctors can review appointments, see dashboard information, and update their profiles.

For complete project architecture, backend configuration, setup instructions, and API overview, see the [root project README](../README.md).

## Quick start

Create `admin/.env`:

```dotenv
VITE_BACKEND_URL=http://localhost:4000
```

Then run:

```bash
npm install
npm run dev -- --port 5174
```

Available scripts:

- `npm run build` - create the production build in `dist/`
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint
