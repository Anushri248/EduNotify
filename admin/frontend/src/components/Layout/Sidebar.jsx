import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaHome, 
  FaUsers, 
  FaBookOpen, 
  FaAd, 
  FaUserShield, 
  FaCog, 
  FaSignOutAlt,
  FaEnvelope
} from 'react-icons/fa';
import { AuthContext } from '../../context/AuthContext';

const Sidebar = () => {
  const { logout } = useContext(AuthContext);

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <FaHome />, exact: true },
    { name: 'Students', path: '/admin/students', icon: <FaUsers /> },
    { name: 'Email Notifications', path: '/admin/notifications', icon: <FaEnvelope /> },
    { name: 'Topics', path: '/admin/topics', icon: <FaBookOpen /> },
    { name: 'Admin/Users', path: '/admin/admins', icon: <FaUserShield /> },
  ];

  return (
    <div className="w-64 bg-secondary text-white h-full flex flex-col">
      <div className="h-16 flex items-center justify-center border-b border-gray-700">
        <h1 className="text-2xl font-bold text-primary">EduNotify</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `group flex items-center px-2 py-2 text-base font-medium rounded-md ${
                  isActive
                    ? 'bg-gray-800 text-white border-l-4 border-primary'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`
              }
            >
              <div className="mr-4 text-xl">{item.icon}</div>
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
      
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-primary hover:bg-pink-700"
        >
          <FaSignOutAlt className="mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
