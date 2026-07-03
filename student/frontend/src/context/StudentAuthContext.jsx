import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE from '../api';

export const StudentAuthContext = createContext();

export const StudentAuthProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const studentInfo = localStorage.getItem('studentInfo');
    if (studentInfo) {
      setStudent(JSON.parse(studentInfo));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const { data } = await axios.post(`${API_BASE}/api/auth/student/login`, {
        email,
        password,
      });
      const studentWithToken = { ...data.student, token: data.token };
      setStudent(studentWithToken);
      // We will store both the token and the student data
      localStorage.setItem('studentInfo', JSON.stringify(studentWithToken));
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('studentInfo');
    setStudent(null);
  };

  return (
    <StudentAuthContext.Provider value={{ student, login, logout, loading }}>
      {children}
    </StudentAuthContext.Provider>
  );
};
