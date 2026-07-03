import React, { useContext } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { StudentAuthContext } from '../context/StudentAuthContext';
import { FaBook, FaUser, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';

const StudentLayout = () => {
  const { student, logout } = useContext(StudentAuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-primary">Student Portal</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/student/dashboard" className="flex items-center space-x-3 text-gray-700 p-2 rounded-lg hover:bg-gray-50">
            <FaTachometerAlt />
            <span>Dashboard</span>
          </Link>
          <Link to="/student/topics" className="flex items-center space-x-3 text-gray-700 p-2 rounded-lg hover:bg-gray-50">
            <FaBook />
            <span>My Topics</span>
          </Link>
          <Link to="/student/profile" className="flex items-center space-x-3 text-gray-700 p-2 rounded-lg hover:bg-gray-50">
            <FaUser />
            <span>Profile</span>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm z-10 p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">
             Welcome back, {student?.name}
          </h2>
          <div className="flex items-center space-x-4">
             <span className="text-gray-600 font-medium">{student?.class}</span>
             <button onClick={handleLogout} className="text-red-500 hover:text-red-700 flex items-center">
                <FaSignOutAlt className="mr-2" /> Logout
             </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
