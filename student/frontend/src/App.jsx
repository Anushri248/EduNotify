import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { StudentAuthProvider } from './context/StudentAuthContext';
import StudentLogin from './pages/StudentLogin';
import StudentDashboard from './pages/StudentDashboard';
import StudentTopics from './pages/StudentTopics';
import StudentTopicDetail from './pages/StudentTopicDetail';
import StudentProfile from './pages/StudentProfile';
import StudentLayout from './components/StudentLayout';
import StudentRoute from './components/StudentRoute';

function App() {
  return (
    <StudentAuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          {/* Base URL redirects or shows login */}
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/" element={<StudentLogin />} />
          
          <Route path="/student" element={<StudentRoute><StudentLayout /></StudentRoute>}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="topics" element={<StudentTopics />} />
            <Route path="topics/:id" element={<StudentTopicDetail />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>
        </Routes>
      </Router>
    </StudentAuthProvider>
  );
}

export default App;
