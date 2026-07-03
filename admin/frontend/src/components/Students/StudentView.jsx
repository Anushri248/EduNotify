import React from 'react';
import { FaUser, FaEnvelope, FaPhone, FaBook, FaCalendarAlt, FaIdBadge } from 'react-icons/fa';
import BaseModal from '../Common/BaseModal';

const StudentView = ({ student, onClose }) => {
  if (!student) return null;

  const footer = (
    <button
      onClick={onClose}
      className="px-5 py-2 text-sm rounded-lg bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 transition-colors"
    >
      Close
    </button>
  );

  return (
    <BaseModal 
      title="Student Details" 
      icon={FaIdBadge}
      onClose={onClose} 
      footer={footer}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-pink-100 text-pink-600 rounded-lg">
            <FaUser size={16} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Full Name</p>
            <p className="text-gray-900 font-semibold">{student.name}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-pink-100 text-pink-600 rounded-lg">
            <FaEnvelope size={16} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Email Address</p>
            <p className="text-gray-900 font-semibold">{student.email}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-pink-100 text-pink-600 rounded-lg">
            <FaPhone size={16} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Phone Number</p>
            <p className="text-gray-900 font-semibold">{student.phone || 'N/A'}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-pink-100 text-pink-600 rounded-lg">
            <FaBook size={16} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Class & Subjects</p>
            <p className="text-gray-900 font-semibold">{student.class}</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {student.subjectsEnrolled?.map(subject => (
                <span key={subject} className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full border border-gray-200">
                  {subject}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-pink-100 text-pink-600 rounded-lg">
            <FaCalendarAlt size={16} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Status</p>
            <p className="mt-0.5">
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                student.isBanned 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-green-100 text-green-800'
              }`}>
                {student.isBanned ? 'Blocked' : 'Active'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </BaseModal>
  );
};

export default StudentView;
