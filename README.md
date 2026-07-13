# HRMS Backend

HRMS Backend is a fast, modular Node.js API that powers a modern Human Resources Management System. Built with Express and MongoDB, this backend is organized around clear controllers, services, and middleware to make development, testing, and scaling straightforward. It provides secure authentication, employee and attendance management, payroll processing, recruitment workflows, and helpful utilities for integrations.

**Features:**

- **REST API:** Clean, modular routes for core HR functionality.
- **Authentication:** JWT-based auth with role middleware.
- **Data models:** Organized Mongoose models for employees, payroll, leave, and more.
- **File uploads:** Cloudinary integration for document storage.
- **Realtime:** Socket support for notifications (where applicable).

**Quick Start**

Prerequisites: Node.js (v16+), npm, and a running MongoDB instance.

1. Install dependencies:

```
cd Backend
npm install
```

2. Create a `.env` file in `Backend` with the following variables:

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret for signing JWTs
- `CLOUDINARY_URL` — (optional) Cloudinary connection string for uploads
- any other env variables used in `src/config`

3. Start the server (development):

```
npm run dev
```

Or start directly:

```
node src/sever.js
```

**Project Structure (high level):**

- `src/controllers/` — route handlers
- `src/models/` — Mongoose schemas
- `src/routes/` — API route definitions
- `src/services/` — business logic and helpers
- `src/middleware/` — auth, error handling, uploads

**Contributing:**
Pull requests are welcome. Please open issues for bugs or feature requests and follow the established code style.

**License:**
Specify your preferred license here.
