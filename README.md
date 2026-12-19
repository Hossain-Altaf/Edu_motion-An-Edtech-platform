# EduMotion: EdTech Learning Management System

A full-stack **MERN** Learning Management System where **students learn**, **instructors teach** and **admins manage the platform**.
Built from the project brief as the **Phase 1 MVP**: a complete enroll-to-completion workflow.

**Stack:** MongoDB · Express.js · React (Vite) · Node.js

**Live demo:** https://edumotion-frontend.onrender.com/
**Video demo:** https://drive.google.com/file/d/1hNPkwE9DCFiEB1BfYE7pBsGjVVjjgNZp/view?usp=sharing


---

## Screenshots

> Add your own images to `docs/screenshots/` using the file names below, and they will show up here.

| Home | Explore courses |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Explore](docs/screenshots/explore.png) |

| Course details | Courses |
|---|---|
| ![Course details](docs/screenshots/course.png) | ![Course player](docs/screenshots/course-player.png) |

| Login | Login Dashboard|
|---|---|
| ![Quiz](docs/screenshots/login.png) | ![Student dashboard](docs/screenshots/student-dashboard.png) |

| SignUp | Signup dashboard |
|---|---|
| ![Instructor dashboard](docs/screenshots/signup.png) | ![Curriculum builder](docs/screenshots/curriculum-builder.png) |

<!-- | Admin dashboard |
|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | -->



---

## Features

### Students
- Browse, search, filter (category, level, price) and sort courses, with pagination
- Enroll in courses and watch video lectures
- Player resumes from the last watched position, with playback speed and picture-in-picture
- Mark lessons complete and track progress per course
- Downloadable lesson resources
- MCQ quizzes with automatic grading, instant results and attempt history
- Rate and review courses you are enrolled in
- Dashboard with enrolled courses, progress, lessons completed and recommendations

### Instructors
- Create, edit and delete courses (category, difficulty, price, thumbnail, prerequisites)
- Build the curriculum: course → modules → lessons, with video URL, duration, resources and free-preview lessons
- Create quizzes and review every student's results
- See enrolled students and their progress
- Dashboard with course stats and ratings
- Submit courses for admin review

### Admins
- Approve or reject submitted courses
- Manage users: search, filter by role, activate/deactivate, delete
- Delete any course
- Platform statistics (students, instructors, courses, enrollments, pending reviews)

### Platform
- JWT authentication, bcrypt password hashing, role-based authorization
- Course lifecycle: `draft → pending → published | rejected`
- Videos are stored as URLs only (never in MongoDB)
- Central error handling and validation messages

---

## Project structure

```
edtech-lms/
├── render.yaml                  Render blueprint (API + website)
├── docs/screenshots/            screenshots for this README
├── backend/                     Node.js + Express + MongoDB
│   ├── server.js                entry point (connects DB, ensures admin, starts server)
│   ├── .env.example
│   └── src/
│       ├── app.js               middleware and route mounting
│       ├── config/db.js         MongoDB connection
│       ├── models/              User, Course, Section, Lesson, Enrollment,
│       │                        Progress, Quiz, Submission, Review
│       ├── controllers/         auth, course, curriculum, enrollment, learn,
│       │                        quiz, review, admin
│       ├── routes/              one file per controller
│       ├── middleware/          auth.js (JWT, roles), error.js
│       ├── utils/               asyncHandler, httpError, ownership, cascade,
│       │                        generateToken, ensureAdmin
│       └── seed/seed.js         demo data
└── frontend/                    React + Vite
    ├── vercel.json              SPA rewrite (if hosted on Vercel)
    ├── .env.example
    └── src/
        ├── main.jsx, App.jsx    entry and routes
        ├── index.css            all styles
        ├── api/axios.js         axios instance, adds the JWT automatically
        ├── context/             AuthContext
        ├── hooks/useFetch.js
        ├── utils/format.js
        ├── components/          Navbar, Footer, ProtectedRoute, PanelLayout, CourseCard,
        │                        VideoPlayer, ProgressBar, Stars, StatusBadge, Loader
        └── pages/
            ├── Home, ExploreCourses, CourseDetails, Login, Register, Profile
            ├── student/         StudentDashboard, MyLearning, CoursePlayer, QuizPage
            ├── instructor/      InstructorDashboard, ManageCourses, CourseWorkspace,
            │                    CourseForm, CurriculumBuilder, QuizBuilder, CourseStudents
            └── admin/           AdminDashboard, AdminCourses, ManageUsers
```

---

## Getting started

**Requirements:** Node.js 18+ and MongoDB (local, or a free MongoDB Atlas cluster).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then edit the values
npm run seed              # optional: demo users, courses and a quiz
npm run dev               # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

In development Vite proxies `/api` to `http://localhost:5000`, so no frontend env file is needed.

### Demo logins (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@edtech.test | admin123 |
| Instructor | instructor@edtech.test | teacher123 |
| Student | student@edtech.test | student123 |

> `npm run seed` **deletes all users, courses, lessons and quizzes** before inserting demo data. Never run it on a live database.

Admins log in at **`/admin/login`**. Admins cannot self-register: the admin account is created automatically when the backend starts, using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/edtech_lms` |
| `JWT_SECRET` | Secret used to sign tokens (use a long random string) | |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin for CORS, no trailing slash | `http://localhost:5173` |
| `ADMIN_NAME` | Name of the auto-created admin | `Admin` |
| `ADMIN_EMAIL` | Admin login email | `admin@edtech.test` |
| `ADMIN_PASSWORD` | Admin login password (change it!) | |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Leave empty in development. In production set it to the deployed API, ending in `/api`, e.g. `https://your-api.onrender.com/api` |

---

## User roles and access

| Page | Access |
|---|---|
| Home, Explore, Course details, Login, Register | Public |
| Student dashboard | Student |
| My learning, Course player, Quiz | Logged-in and enrolled |
| Instructor dashboard, My courses, Course workspace | Instructor, Admin |
| Admin dashboard, Courses, Users | Admin |

---

## Database collections

| Collection | Main fields |
|---|---|
| `users` | name, email, password (hashed), role, profileImage, bio, isActive |
| `courses` | instructor, title, description, category, difficulty, price, thumbnail, prerequisites, status, ratingAvg, ratingCount, enrollmentCount |
| `sections` | course, title, order |
| `lessons` | section, course, title, videoUrl, duration, resources, order, isPreview |
| `enrollments` | student, course, enrolledAt (unique per student and course) |
| `progress` | student, course, completedLessons, lastWatchedLesson, lastPosition |
| `quizzes` | course, title, passPercentage, questions (text, options, correctIndex) |
| `submissions` | quiz, course, student, answers, score, total, percent, passed |
| `reviews` | course, student, rating, comment (one per student per course) |

---

## API reference

Base URL: `/api`. Send `Authorization: Bearer <token>` for protected routes.

**Auth**
| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public (student or instructor) |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | User |
| PUT | `/auth/profile` | User |
| PUT | `/auth/password` | User |

**Courses**
| Method | Endpoint | Access |
|---|---|---|
| GET | `/courses` (query: `q, category, difficulty, price, sort, page, limit`) | Public |
| GET | `/courses/categories` | Public |
| GET | `/courses/:id` | Public (video URLs hidden unless enrolled, owner, admin or preview) |
| POST | `/courses` | Instructor |
| PUT | `/courses/:id` | Owner / Admin |
| PUT | `/courses/:id/submit` | Owner (request review) |
| DELETE | `/courses/:id` | Owner / Admin |
| GET | `/courses/instructor/mine` | Instructor |
| GET | `/courses/instructor/stats` | Instructor |

**Curriculum**
| Method | Endpoint | Access |
|---|---|---|
| POST | `/courses/:courseId/sections` | Owner |
| PUT, DELETE | `/sections/:id` | Owner |
| POST | `/sections/:sectionId/lessons` | Owner |
| PUT, DELETE | `/lessons/:id` | Owner |

**Enrollment and learning**
| Method | Endpoint | Access |
|---|---|---|
| POST | `/enrollments` | User |
| GET | `/enrollments/me` | User |
| GET | `/enrollments/course/:courseId` | Owner / Admin |
| GET | `/learn/:courseId` | Enrolled / Owner |
| PUT | `/learn/:courseId/lessons/:lessonId/complete` | Enrolled |
| PUT | `/learn/:courseId/last-watched` | Enrolled |

**Quizzes**
| Method | Endpoint | Access |
|---|---|---|
| GET, POST | `/courses/:courseId/quizzes` | Owner |
| GET | `/quizzes/:id` | Enrolled (no answers) |
| PUT, DELETE | `/quizzes/:id` | Owner |
| POST | `/quizzes/:id/submit` | Enrolled |
| GET | `/quizzes/:id/submissions/me` | Enrolled |
| GET | `/quizzes/:id/submissions` | Owner |

**Reviews**
| Method | Endpoint | Access |
|---|---|---|
| GET | `/courses/:courseId/reviews` | Public |
| POST | `/courses/:courseId/reviews` | Enrolled |
| DELETE | `/courses/:courseId/reviews/me` | Reviewer |

**Admin**
| Method | Endpoint |
|---|---|
| GET | `/admin/stats` |
| GET | `/admin/users` (query: `role, q`) |
| PUT, DELETE | `/admin/users/:id` |
| GET | `/admin/courses` (query: `status`) |
| PUT | `/admin/courses/:id/status` |
| DELETE | `/admin/courses/:id` |

---

## Deployment (all on Render)

1. **Database:** create a free MongoDB Atlas cluster, add a database user, allow `0.0.0.0/0` under Network Access, and copy the connection string (with a database name such as `edtech_lms`).
2. **Push** the project to GitHub (never commit `.env` files).
3. **Backend:** Render → New → Web Service. Root Directory `backend`, Build `npm install`, Start `npm start`. Add `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Check `/api/health`.
4. **Frontend:** Render → New → Static Site. Root Directory `frontend`, Build `npm install && npm run build`, Publish Directory `dist`, env `VITE_API_URL=https://<api>.onrender.com/api`. Add a rewrite rule `/*` → `/index.html`.
5. **Connect:** set `CLIENT_URL` on the backend to the static site URL (no trailing slash) and redeploy.

Shortcut: Render → New → **Blueprint** reads `render.yaml` and creates both services.

Free Render web services sleep after inactivity, so the first request can take around a minute.

### Troubleshooting

| Problem | Likely cause |
|---|---|
| CORS or network error on login | `CLIENT_URL` is missing, wrong, or has a trailing slash |
| Site loads but API calls return 404 | `VITE_API_URL` is wrong or missing `/api`; rebuild the frontend after changing it |
| Backend crashes on start | Wrong `MONGO_URI`, or Atlas Network Access is not open |
| Page refresh shows 404 | Missing `/*` → `/index.html` rewrite on the static site |
| No admin account | Check `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, then restart the backend |

---

## Roadmap

**Phase 2: enhanced platform**
Assignment submission and grading · timed exams · certificates · notifications · discussion forums · payment gateway (SSLCommerz, bKash, Nagad) · instructor earnings and analytics · bookmarks and learning history.

**Phase 3: advanced platform**
AI learning assistant · AI quiz generator · live classes · coding playground · gamification · personalized recommendations · advanced analytics.

**Known limits of this MVP**
- Paid courses enroll without payment until the payment gateway is added.
- Thumbnails and videos are linked by URL; there is no file upload yet (use Cloudinary, Mux or S3).
- Only multiple-choice quizzes (single correct answer) are supported.

---

## License

Add your preferred license here (for example MIT).