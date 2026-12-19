# Lernova: EdTech Learning Management System (MERN)

A Learning Management System with three roles: **students** learn, **instructors** teach, **admins** manage the platform.
This is the **Phase 1 MVP** from the project brief.

```
edtech-lms/
├── backend/                 Node.js + Express + MongoDB (Mongoose)
│   ├── server.js            entry point
│   └── src/
│       ├── config/          database connection
│       ├── models/          User, Course, Section, Lesson, Enrollment, Progress, Quiz, Submission, Review
│       ├── controllers/     business logic
│       ├── routes/          REST endpoints
│       ├── middleware/      JWT auth, role authorization, error handling
│       ├── utils/           helpers (ownership checks, cascade delete, tokens)
│       └── seed/            demo data
└── frontend/                React (Vite) + React Router + Axios
    └── src/
        ├── api/             axios instance (adds JWT automatically)
        ├── context/         AuthContext
        ├── hooks/           useFetch
        ├── components/      Navbar, CourseCard, VideoPlayer, ProtectedRoute, ...
        └── pages/
            ├── (public)     Home, ExploreCourses, CourseDetails, Login, Register, Profile
            ├── student/     StudentDashboard, MyLearning, CoursePlayer, QuizPage
            ├── instructor/  Dashboard, ManageCourses, CourseWorkspace (details, curriculum, quizzes, students)
            └── admin/       AdminDashboard, ManageUsers, AdminCourses
```

## Run it

Requirements: Node 18+ and MongoDB (local, or a free MongoDB Atlas URI).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # set MONGO_URI and a long random JWT_SECRET
npm run seed                # optional demo data
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

The admin account is created automatically when the backend starts, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`. Admins log in at `/admin/login` (also linked in the footer and on the login page). Change the default password before deploying.

Demo logins after `npm run seed`:

| Role       | Email                  | Password   |
|------------|------------------------|------------|
| Admin      | admin@edtech.test      | admin123   |
| Instructor | instructor@edtech.test | teacher123 |
| Student    | student@edtech.test    | student123 |

## What is included (Phase 1)

- JWT authentication, bcrypt password hashing, role-based authorization (student / instructor / admin), profile and password change
- Course CRUD with categories, difficulty, price (free/paid), thumbnail, prerequisites
- Hierarchical curriculum: course → modules (sections) → lessons, with video URL, duration, downloadable resources and free-preview lessons
- Browse, search, filter (category, level, price), sort and pagination
- Enrollment, video player (resume position, playback speed, picture-in-picture, YouTube or direct video links)
- Lesson completion and course progress tracking
- MCQ quizzes with automatic grading, instant results, attempt history; instructors see all results
- Reviews and ratings (enrolled students only)
- Course approval flow: draft → submitted → admin approves or rejects
- Role dashboards: student (progress, recommendations), instructor (course stats, students), admin (stats, users, courses)

## Notes and next steps

- Videos are never stored in MongoDB, only URLs. Upload videos to Cloudinary, Mux or S3 and paste the link into a lesson.
- Paid courses currently enroll without payment. The payment gateway (SSLCommerz / bKash / Nagad) is Phase 2.
- `bcryptjs` is used instead of `bcrypt` (same hashing, no native build step).
- Phase 2 ideas: assignments, timed exams, certificates, notifications, discussion forums, payments.
