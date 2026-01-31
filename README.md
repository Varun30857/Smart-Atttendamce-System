# Smart Attendance System (MERN Stack)

A production-ready QR-based Smart Attendance web application with role-based access.

## Features
- **Role-Based Access**: Admin, Teacher, Student.
- **QR Attendance**: Teachers generate dynamic sessions; Students scan to mark attendance.
- **Smart Validation**: Time-limited sessions, Location/Geofencing validation, Device fingerprinting.
- **Tech Stack**: MongoDB, Express, React, Node.js (MERN), Vite, Tailwind-free CSS (Glassmorphism).

## Prerequisites
- Node.js (v14+)
- MongoDB (running locally or cloud URI)

## Setup

### 1. Database
Ensure MongoDB is running locally on default port `27017` or update `server/.env`.

### 2. Backend (Server)
```bash
cd server
npm install
npm run dev
```
Server runs on `http://localhost:5000`.

### 3. Frontend (Client)
Open a new terminal:
```bash
cd client
npm install
npm run dev
```
Client runs on `http://localhost:5173`.

## Usage Guide

### Roles
- **Teacher**: Register with role "Teacher". 
  - Create Classes (Admin/Teacher only). Note: For demo, you might need to seed classes manually or use Postman, or I'll assume you can check API directly.
  - Create Session -> Generates QR.
- **Student**: Register with role "Student".
  - Dashboard -> Scan QR.
  - Must be within radius (if location enabled).

### API Endpoints
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/classes`
- POST `/api/sessions`
- POST `/api/attendance`

## Clean Architecture
- **Controllers**: Logic separation.
- **Models**: Mongoose schemas validation.
- **Middleware**: JWT Auth & RBAC.
