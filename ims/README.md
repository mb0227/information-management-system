# Information Management System

A modern, secure information management system built with Next.js 15, featuring advanced authentication, responsive design, and a comprehensive admin dashboard.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run the development server
npm run dev
```

Visit `http://localhost:3000` to access the application.

## 📋 Project Overview

## 🗂️ Directory Structure

```
src/
├── app/
│   ├── api/
│   │   └── auth/
│   │       ├── login/
│   │       │   └── route.js          # Login API endpoint
│   │       └── register/
│   │           └── route.js          # Registration API endpoint
│   │       └── me/
│   │           └── route.js          # Get user
│   │       └── logout/
│   │           └── route.js         # Log out
│   ├── dashboard/
│   │   └── page.js                   # Main dashboard (protected)
│   ├── register/
│   │   └── page.js                   # Registration page
│   ├── globals.css                   # Global styles
│   ├── layout.js                     # Root layout
│   └── page.js                       # Login page (home)
├── lib/
│   └── prisma.js                      
│   └── auth.js                       
└── middleware.js                     # Route protection middleware
```

## 🔐 Authentication System

### Backend API Routes

**POST `/api/auth/register`**
- Creates new admin account
- Validates email uniqueness
- Hashes password with bcrypt
- Sets authentication cookie
- Auto-redirects to dashboard

**POST `/api/auth/login`**
- Validates user credentials
- Compares hashed passwords
- Sets secure JWT cookie
- Returns success/error response

### Frontend Routes

**`/` (Login Page)**
- Modern glassmorphism design
- Form validation
- Loading states
- Auto-redirect after login

**`/register` (Registration Page)**
- Password strength indicator
- Confirm password validation
- Real-time form feedback
- Security features display

**`/dashboard` (Protected Route)**
- Requires authentication
- Main admin interface
- Accessible only after login

**`/logout` (Protected Route)**
- Logs out

## 🛡️ Security Features

### Authentication
- JWT tokens for session managementThis application provides a complete school management solution with secure authentication, modern UI/UX, and comprehensive administrative tools for managing students, teachers, and school operations.

- Secure HTTP-only cookies
- Password hashing with bcrypt
- Route protection middleware

### Database Security
- Parameterized queries (SQL injection prevention)
- Input validation and sanitization
- Secure password storage

### Frontend Security
- CSRF protection
- XSS prevention
- Secure form handling

## 💾 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🎨 UI/UX Features

### Design System
- **Color Scheme**: Gradient backgrounds with glassmorphism effects
- **Typography**: Modern, readable font hierarchy
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Mobile-first design approach

### Key Components
- **Gradient Backgrounds**: Dynamic, animated gradients
- **Glass Cards**: Backdrop blur effects with transparency
- **Interactive Forms**: Real-time validation and feedback
- **Loading States**: Smooth loading animations
- **Password Visibility**: Toggle password visibility
- **Strength Indicators**: Visual password strength feedback

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL="file:./dev.db"

# JWT Secret
JWT_SECRET="your-super-secret-jwt-key-here"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Middleware Configuration
- Protects `/dashboard` routes
- Redirects unauthenticated users to login
- Handles cookie-based authentication

