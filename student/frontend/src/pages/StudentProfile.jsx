import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { StudentAuthContext } from '../context/StudentAuthContext';
import { toast } from 'react-toastify';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { student } = useContext(StudentAuthContext);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${student.token}` },
        };
        const res = await axios.get(`${API_BASE}/api/student/profile`, config);
        setProfile(res.data.data);
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [student]);

  if (loading) return <div className="text-center py-10">Loading Profile...</div>;
  if (!profile) return <div className="text-center py-10 text-red-500">Profile not found</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-xl font-semibold text-gray-800">Student Profile</h2>
      </div>
      
      <div className="p-6 space-y-6">
        <div className="flex items-center space-x-4">
          <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center text-white text-3xl font-bold">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{profile.name}</h3>
            <p className="text-gray-500">{profile.email}</p>
          </div>
        </div>
        
        <div className="border-t border-gray-200 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Class</h4>
            <p className="mt-1 text-lg text-gray-900">{profile.class}</p>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Status</h4>
            <p className="mt-1">
               <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${profile.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                 {profile.status === 'active' ? 'Active' : 'Inactive / Banned'}
               </span>
            </p>
          </div>
          
          <div className="md:col-span-2">
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Enrolled Subjects</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.enrolledSubjects.map((sub, idx) => (
                 <span key={idx} className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                   {sub}
                 </span>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Join Date</h4>
            <p className="mt-1 text-md text-gray-900">{new Date(profile.joinedDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
