import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FaUserCircle } from 'react-icons/fa';

const Header = () => {
  const { user } = useContext(AuthContext);

  return (
    <header className="bg-white shadow-sm z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Admin Dashboard
            </h2>
          </div>
          <div className="flex items-center">
            <div className="flex items-center text-gray-700">
              <FaUserCircle className="h-8 w-8 text-gray-400 mr-2" />
              <span className="font-medium">{user?.role || 'Admin'}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
