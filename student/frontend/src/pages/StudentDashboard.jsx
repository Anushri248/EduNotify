import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { StudentAuthContext } from '../context/StudentAuthContext';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { FiBook, FiCheckCircle, FiClock, FiGrid } from 'react-icons/fi';

const CountUp = ({ end, duration = 1500 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeProgress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return <>{count}</>;
};

const colorMap = {
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-500' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-500' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-500' }
};

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const { student } = useContext(StudentAuthContext);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${student.token}`,
          },
        };
        const res = await axios.get(`${API_BASE}/api/student/dashboard`, config);
        setData(res.data.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (student?.token) {
      fetchDashboard();
    }
  }, [student]);

  if (loading) return (
    <div className="space-y-6 animate-pulse">
       <div className="h-40 bg-gray-200 rounded-2xl w-full"></div>
       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>)}
       </div>
    </div>
  );
  if (!data) return <div className="text-center mt-10 text-red-500">Failed to load data</div>;

  const progressPercentage = data.totalEnrolledTopics > 0 
    ? Math.round((data.totalCompletedTopics / data.totalEnrolledTopics) * 100) 
    : 0;

  return (
    <div className="pb-8 overflow-hidden space-y-8">
      {/* Welcome Banner */}
      <div className={`relative overflow-hidden bg-gradient-to-r from-teal-500 to-emerald-600 p-5 rounded-xl text-white shadow-md transform transition-all duration-1000 ease-out ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0 scale-95'}`}>
        {/* Background decorative circles */}
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute right-40 -bottom-10 w-32 h-32 bg-white opacity-10 rounded-full blur-xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">Hello, {student?.name || 'Student'}! 👋</h1>
            <p className="text-teal-50 text-sm">
              You are enrolled in <span className="font-bold text-white">{data.student.class}</span>. Ready to learn?
            </p>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-3 min-w-[180px] shadow-sm border border-white/20">
            <p className="text-xs text-teal-50 mb-1 font-medium tracking-wide">Overall Progress</p>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-2xl font-bold tracking-tight"><CountUp end={progressPercentage} duration={2000} />%</span>
            </div>
            <div className="w-full bg-black/20 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-white h-2 rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${isLoaded ? progressPercentage : 0}%`, transitionDelay: '500ms' }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Enrolled Subjects', value: data.totalSubjects, icon: FiGrid, color: 'indigo' },
          { label: 'Total Topics', value: data.totalEnrolledTopics, icon: FiBook, color: 'blue' },
          { label: 'Topics Completed', value: data.totalCompletedTopics, icon: FiCheckCircle, color: 'emerald' },
          { label: 'In Progress', value: data.totalEnrolledTopics - data.totalCompletedTopics, icon: FiClock, color: 'amber' }
        ].map((stat, idx) => (
          <div key={idx} className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5 hover:shadow-md transition-all duration-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ transitionDelay: `${200 + idx * 100}ms` }}>
            <div className={`${colorMap[stat.color].bg} p-4 rounded-full ${colorMap[stat.color].text}`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-800">
                <CountUp end={stat.value} duration={1500} />
              </p>
              <h3 className="text-gray-500 text-xs font-bold mt-1 uppercase tracking-wider">{stat.label}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Enrolled Subjects Cards */}
      <div className={`transition-all duration-1000 delay-500 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FiGrid className="text-teal-600" /> Your Subjects
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.student.enrolledSubjects.map((sub, idx) => (
            <Link 
              key={idx} 
              to={`/student/topics?subject=${sub}`}
              className={`block bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:-translate-y-1 hover:border-teal-100 transition-all duration-300 transform ${isLoaded ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
              style={{ transitionDelay: `${400 + idx * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center text-teal-600 shadow-sm">
                  <FiBook size={24} />
                </div>
                <span className="text-teal-700 bg-teal-50 border border-teal-100 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                  Active
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{sub}</h3>
              <p className="text-sm text-gray-500 flex items-center font-medium group">
                Open Study Materials 
                <span className="text-teal-500 ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
