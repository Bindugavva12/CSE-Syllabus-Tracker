import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/common/Layout';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import YearSectionSelection from './pages/YearSectionSelection';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import YearsSectionsManagement from './components/admin/YearsSectionsManagement';
import SemestersManagement from './components/admin/SemestersManagement';
import SubjectsManagement from './components/admin/SubjectsManagement';
import FacultyManagement from './components/admin/FacultyManagement';
import StudentManagement from './components/admin/StudentManagement';
import Reports from './components/admin/Reports';

// Faculty Components
import FacultyDashboard from './components/faculty/FacultyDashboard';
import FacultySubjects from './components/faculty/FacultySubjects';
import UploadSyllabus from './components/faculty/UploadSyllabus';
import DailyUpdate from './components/faculty/DailyUpdate';
import ProgressAnalytics from './components/faculty/ProgressAnalytics';

// Student Components
import StudentDashboard from './components/student/StudentDashboard';
import StudentSubjects from './components/student/StudentSubjects';
import SyllabusProgress from './components/student/SyllabusProgress';
import ExamPreparation from './components/student/ExamPreparation';
import StudyPlanner from './components/student/StudyPlanner';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Role-based Dashboard Redirect
const DashboardRedirect = () => {
  const { user } = useAuth();
  
  switch (user?.role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'faculty':
      return <Navigate to="/faculty/dashboard" replace />;
    case 'student':
      return <Navigate to="/student/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

// Unauthorized Page
const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="max-w-md w-full text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
      <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
      <button 
        onClick={() => window.history.back()}
        className="text-primary-600 hover:text-primary-500"
      >
        Go Back
      </button>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
          
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Dashboard Redirect */}
            <Route path="/" element={<DashboardRedirect />} />
            <Route path="/dashboard" element={<DashboardRedirect />} />
            
            {/* Student Routes */}
            <Route 
              path="/student/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/subjects" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentSubjects />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/progress" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <SyllabusProgress />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/exam-prep" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <ExamPreparation />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/study-planner" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudyPlanner />
                </ProtectedRoute>
              } 
            />
            
            {/* Faculty Routes */}
            <Route 
              path="/faculty/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultyDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty/subjects" 
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultySubjects />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty/upload-syllabus" 
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <UploadSyllabus />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty/daily-update" 
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <DailyUpdate />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty/analytics" 
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <ProgressAnalytics />
                </ProtectedRoute>
              } 
            />
            
            {/* Admin Routes */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/years-sections" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <YearsSectionsManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/semesters" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <SemestersManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/subjects" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <SubjectsManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/faculty" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <FacultyManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/students" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <StudentManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/reports" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Reports />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;