# Information Management System (IMS)

A full-featured school Information Management System built with **Next.js** (App Router), **Prisma**, and **PostgreSQL**.  
Supports role-based dashboards and workflows for **Admin**, **Teacher**, **Student**, and **Parent** users.

---

## 🚀 Features

- **Admin Portal**: Manage students, teachers, classes, schedules, announcements, and generate reports (PDF).
- **Teacher Portal**: Manage assignments, grade submissions, view class rosters, track attendance, and generate progress reports.
- **Student Portal**: Enroll in courses, view and submit assignments, check grades (DMC), see schedule, and read announcements.
- **Parent Portal**: View linked children's grades and attendance, communicate with teachers, view profile.
- **Authentication & RBAC**: Secure login, role-based access, JWT, password hashing, and change password functionality.
- **Modern UI**: Tailwind CSS, responsive sidebars, Heroicons.
- **RESTful API**: Rich API surface for all core entities, file uploads, and report generation.
- **Prisma ORM**: Robust relational modeling, migrations, and data security.

---

## 🗂️ Project Structure

```
/app
  /admin-home        # Admin dashboard & sections (announcements, classes, students, etc.)
  /api               # All API endpoints (REST, auth, file upload, etc.)
  /components        # Reusable UI components (forms, settings, etc.)
  /parent-home       # Parent dashboard & views (grades, attendance, profile)
  /student-home      # Student dashboard & views
  /teacher-home      # Teacher dashboard & views
  /register          # Admin-only registration
/lib
  auth.js            # Auth helpers: JWT, bcrypt, session
  prisma.js          # Prisma client instance
globals.css          # Tailwind global styles
layout.js            # App shell/layout
middleware.js       
```

---

## 🧑‍💼 Roles & Key Workflows

### 1. **Admin**
- CRUD for students, teachers, parents, and classes.
- Post and manage announcements.
- View and generate PDF reports.
- Link/unlink parents to students.
- Edit student and teacher details.

### 2. **Teacher**
- Manage class rosters and schedules.
- Create, assign, and grade assignments.
- Track and record attendance.
- Submit progress reports (PDF).
- Communicate with parents.

### 3. **Student**
- Enroll in available courses.
- Submit assignments and view feedback.
- View digital marksheet (DMC).
- See class schedule and announcements.
- Profile & password management.

### 4. **Parent**
- View grades and attendance for linked children.
- Profile management.

---

## 🛡️ Authentication

- JWT-based authentication; role included in token.
- Admins can register with a special token.
- All users can change their password from the settings page.
- Passwords are securely hashed using bcrypt.

---

## ⚙️ Setup & Development

1. **Clone & Install**
    ```sh
    cd ims
    npm install
    ```

2. **Configure Environment**
    - Set up a `.env` file with:
        ```
        DATABASE_URL=postgresql://...
        JWT_SECRET=your-secret-key
        NEXT_PUBLIC_ADMIN_TOKEN=your-admin-signup-token
        ```

3. **Prisma Setup**
    ```sh
    npx prisma db push
    ```

4. **Run the App**
    ```sh
    npm run dev
    ```

---

## 🔗 API Highlights

- `POST /api/auth/login` — Login for all users.
- `POST /api/auth/register?adminToken=ADMIN_TOKEN_FROM_ENV` — Admin registration (with token).
- `GET /api/auth/me` — Get current user.
- `POST /api/auth/change-password` — Change password.
- `POST /api/auth/verify-password` — Verify password.
- `GET /api/announcements` — List announcements.
- `GET /api/parents/grades` — Parent: view child's grades.
- `GET /api/parents/attendance` — Parent: view child's attendance.
- `GET /api/students/[id]/grades` — Student grades.
- `GET /api/teachers/classes/[classId]/grades` — Teacher: class grades.

_See `/app/api` for all endpoints._

---

## 🖥️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Database/ORM**: [PostgreSQL](https://www.postgresql.org/), [Prisma](https://www.prisma.io/)
- **Auth**: JWT, bcryptjs, jose
- **UI**: React, Tailwind CSS, Heroicons, Lucide
- **PDF/Archiving**: react-pdf, archiver

---

## 💻 Development Scripts

- `npm run dev` — Start Next.js in development
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run lint checks

---
