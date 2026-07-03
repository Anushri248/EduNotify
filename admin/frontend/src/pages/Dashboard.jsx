import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FiUsers, FiBook, FiBell, FiLayers } from 'react-icons/fi';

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

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalNotifications: 0,
    totalTopics: 0,
    totalSubjects: 0,
    subjectDistribution: [],
    topLearners: [],
    recentActivity: null
  });
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [animateBars, setAnimateBars] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setAnimateBars(true), 100);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        const { data } = await axios.get(`${API_BASE}/api/dashboard/stats`, config);
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.token) {
      fetchStats();
    }
  }, [user]);

  const activityFeed = [];
  if (stats.recentActivity) {
    stats.recentActivity.students?.forEach(s => activityFeed.push({ type: 'student', title: `New student registered: ${s.name}`, date: s.createdAt }));
    stats.recentActivity.topics?.forEach(t => activityFeed.push({ type: 'topic', title: `New topic created: ${t.title}`, date: t.createdAt }));
    stats.recentActivity.notifications?.forEach(n => activityFeed.push({ type: 'notification', title: `Notification sent: ${n.title}`, date: n.createdAt }));
    activityFeed.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  return (
    <div className="pb-8 overflow-hidden">
      {/* Welcome Header */}
      <div className={`mb-6 bg-gradient-to-r from-blue-600 to-indigo-700 p-5 rounded-xl text-white shadow-md transform transition-all duration-1000 ease-out ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0 scale-95'}`}>
        <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.name || 'Admin'}! 👋</h1>
        <p className="text-blue-100 text-sm">Here's a quick overview of what's happening today.</p>
      </div>

      {/* Quick Actions */}
      <div className={`mb-6 transition-all duration-1000 delay-100 ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/topics" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 hover:scale-105 transition-all shadow-sm flex items-center gap-2">
            <FiBook /> Create Topic
          </Link>
          <Link to="/admin/students" className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 hover:scale-105 transition-all shadow-sm flex items-center gap-2">
            <FiUsers /> Manage Students
          </Link>
          <Link to="/admin/notifications" className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 hover:scale-105 transition-all shadow-sm flex items-center gap-2">
            <FiBell /> Send Notification
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Students', value: stats.totalStudents, icon: FiUsers, color: 'blue' },
          { label: 'Notifications', value: stats.totalNotifications, icon: FiBell, color: 'purple' },
          { label: 'Total Topics', value: stats.totalTopics, icon: FiBook, color: 'green' },
          { label: 'Subjects', value: stats.totalSubjects, icon: FiLayers, color: 'orange' }
        ].map((stat, idx) => (
          <div key={idx} className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all duration-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`} style={{ transitionDelay: `${200 + idx * 100}ms` }}>
            <div className={`bg-${stat.color}-100 p-4 rounded-lg text-${stat.color}-600`}>
              <stat.icon size={24} />
            </div>
            <div>
              <h3 className="text-gray-500 text-sm font-medium">{stat.label}</h3>
              <p className="text-3xl font-bold text-gray-800 mt-1">
                {loading ? '...' : <CountUp end={stat.value} duration={2000} />}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (Distribution + Top Learners) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Subject Distribution */}
          <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition-all duration-1000 delay-300 ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Subject Distribution</h2>
            {loading ? (
              <p className="text-gray-500 animate-pulse">Loading data...</p>
            ) : stats.subjectDistribution?.length > 0 ? (
              <div className="space-y-5">
                {stats.subjectDistribution.map((sub, idx) => (
                  <div key={sub._id}>
                    <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                      <span>{sub._id}</span>
                      <span className="text-gray-500"><CountUp end={sub.count} duration={1500} /> Topics</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: `${animateBars ? (sub.count / stats.totalTopics) * 100 : 0}%`, 
                          transitionDelay: `${100 + idx * 100}ms` 
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No data available.</p>
            )}
          </div>

          {/* Top Learners */}
          <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition-all duration-1000 delay-500 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <h2 className="text-xl font-semibold text-gray-800 mb-6 flex justify-between items-center">
              Top Learners
              <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">By completed topics</span>
            </h2>
            {loading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse"></div>)}
              </div>
            ) : stats.topLearners?.length > 0 ? (
              <ul className="space-y-4">
                {stats.topLearners.map((learner, idx) => (
                  <li key={learner._id} className={`flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-all duration-500 transform hover:scale-[1.02] ${!loading ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`} style={{ transitionDelay: `${idx * 100}ms` }}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm ${
                        idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                        idx === 1 ? 'bg-gray-200 text-gray-700' :
                        idx === 2 ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{learner.name}</p>
                        <p className="text-xs text-gray-500">{learner.email}</p>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-md">
                      <CountUp end={learner.completedTopicsCount} duration={1000} /> Topics
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No student progress data yet.</p>
            )}
          </div>
        </div>

        {/* Right Column (Activity Feed) */}
        <div className={`transition-all duration-1000 delay-500 ${isLoaded ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Recent Activity</h2>
            {loading ? (
              <div className="space-y-6 ml-4 border-l-2 border-gray-100 pt-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="pl-6 relative h-10 bg-gray-50 rounded animate-pulse">
                     <span className="absolute w-4 h-4 rounded-full bg-gray-200 -left-[9px] top-2"></span>
                  </div>
                ))}
              </div>
            ) : activityFeed.length > 0 ? (
              <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 mt-4">
                {activityFeed.slice(0, 10).map((activity, idx) => (
                  <div key={idx} className={`relative pl-6 transition-all duration-700 ease-out transform ${!loading ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`} style={{ transitionDelay: `${300 + idx * 150}ms` }}>
                    <span className={`absolute flex items-center justify-center w-4 h-4 rounded-full -left-[9px] ring-4 ring-white ${
                      activity.type === 'student' ? 'bg-green-500' :
                      activity.type === 'topic' ? 'bg-blue-500' : 'bg-purple-500'
                    }`}>
                    </span>
                    <p className="text-sm font-medium text-gray-800 leading-tight mb-1">{activity.title}</p>
                    <time className="text-xs text-gray-500">
                      {new Date(activity.date).toLocaleDateString()} at {new Date(activity.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </time>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No recent activity.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
