import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { StudentAuthContext } from '../context/StudentAuthContext';

const StudentRoute = ({ children }) => {
  const { student, loading } = useContext(StudentAuthContext);

  if (loading) return <div>Loading...</div>;

  return student && student.role === 'student' ? (
    children
  ) : (
    <Navigate to="/login" replace />
  );
};

export default StudentRoute;
