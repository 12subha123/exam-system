# Exam System

A full-stack exam system with a Node.js backend and a React frontend.

## Structure

- `backend/` - Express API, MongoDB models, authentication, exam management, and Socket.IO support.
- `frontend/` - React application with login/register flow, exam list, exam taking, and results.

## Backend Setup

1. Change to backend directory:
   ```powershell
   cd \workspace\exam-system\backend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create or update `.env` with your MongoDB connection and JWT secret.
4. Seed a sample admin user:
   ```powershell
   npm run seed-admin
   ```
5. Start the backend:
   ```powershell
   npm run dev
   ```

## Frontend Setup

1. Change to frontend directory:
   ```powershell
   cd \workspace\exam-system\frontend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start the React app:
   ```powershell
   npm start
   ```

## API Collection

Import `exam-system.postman_collection.json` into Postman. Set the `baseUrl` variable to `http://localhost:5000` and use the `token` variable after login.

## Notes

- Backend runs on `http://localhost:5000` by default.
- Frontend is configured to target the backend API at `http://localhost:5000/api`.
- Use the admin role to create exams and add questions via the API.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/exams`
- `GET /api/exams/:examId`
- `POST /api/exams/:examId/submit`
- `GET /api/exams/results`
- `GET /api/exams/results/:resultId`
