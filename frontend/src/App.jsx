import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import PanelLayout from './components/PanelLayout';

import Home from './pages/Home';
import ExploreCourses from './pages/ExploreCourses';
import CourseDetails from './pages/CourseDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

import StudentDashboard from './pages/student/StudentDashboard';
import MyLearning from './pages/student/MyLearning';
import CoursePlayer from './pages/student/CoursePlayer';
import QuizPage from './pages/student/QuizPage';

import InstructorDashboard from './pages/instructor/InstructorDashboard';
import ManageCourses from './pages/instructor/ManageCourses';
import CourseWorkspace from './pages/instructor/CourseWorkspace';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import AdminCourses from './pages/admin/AdminCourses';

const instructorLinks = [
  { to: '/instructor', label: 'Overview', end: true },
  { to: '/instructor/courses', label: 'My courses' },
  { to: '/instructor/courses/new', label: 'Create course' },
];
const adminLinks = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/courses', label: 'Courses' },
  { to: '/admin/users', label: 'Users' },
];

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* public */}
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<ExploreCourses />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Login admin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* student / enrolled */}
        <Route path="/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/my-learning" element={<ProtectedRoute><MyLearning /></ProtectedRoute>} />
        <Route path="/learn/:courseId" element={<ProtectedRoute><CoursePlayer /></ProtectedRoute>} />
        <Route path="/quiz/:quizId" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />

        {/* instructor */}
        <Route element={<ProtectedRoute roles={['instructor', 'admin']}><PanelLayout title="Instructor" links={instructorLinks} /></ProtectedRoute>}>
          <Route path="/instructor" element={<InstructorDashboard />} />
          <Route path="/instructor/courses" element={<ManageCourses />} />
          <Route path="/instructor/courses/:id" element={<CourseWorkspace />} />
        </Route>

        {/* admin */}
        <Route element={<ProtectedRoute roles={['admin']}><PanelLayout title="Admin" links={adminLinks} /></ProtectedRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/users" element={<ManageUsers />} />
        </Route>

        <Route path="*" element={<div className="container page"><div className="empty">Page not found.</div></div>} />
      </Routes>
      <Footer />
    </>
  );
}
