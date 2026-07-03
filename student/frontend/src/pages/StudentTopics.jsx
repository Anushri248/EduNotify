import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { StudentAuthContext } from '../context/StudentAuthContext';
import { toast } from 'react-toastify';
import { Link, useSearchParams } from 'react-router-dom';

const StudentTopics = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const subjectParam = searchParams.get('subject') || '';
  const searchStrParam = searchParams.get('search') || '';
  
  const [subjectFilter, setSubjectFilter] = useState(subjectParam);
  const [searchTerm, setSearchTerm] = useState(searchStrParam);

  const { student } = useContext(StudentAuthContext);

  useEffect(() => {
    fetchTopics();
    // eslint-disable-next-line
  }, [subjectFilter, searchParams]); // re-fetch when params change

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${student.token}` },
      };
      
      let url = `${API_BASE}/api/student/topics?page=1&limit=50`;
      if (subjectFilter) url += `&subject=${subjectFilter}`;
      if (searchTerm) url += `&search=${searchTerm}`;

      const res = await axios.get(url, config);
      setTopics(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch topics');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ search: searchTerm, subject: subjectFilter });
    fetchTopics();
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800">Your Topics</h2>
      </div>

      <div className="p-6">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 mb-6">
          <select
            value={subjectFilter}
            onChange={(e) => {
               setSubjectFilter(e.target.value);
               setSearchParams({ search: searchTerm, subject: e.target.value });
            }}
            className="input-field md:w-1/4"
          >
            <option value="">All Subjects</option>
            {student?.enrolledSubjects?.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
          
          <input
            type="text"
            placeholder="Search topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>

        {loading ? (
          <div className="text-center py-10 text-gray-500">Loading topics...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Topic Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topics.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-4 text-center text-gray-500">No topics found</td>
                  </tr>
                ) : (
                  topics.map((topic) => (
                    <tr key={topic._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{topic.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{topic.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(topic.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {topic.isCompleted ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Completed</span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Link to={`/student/topics/${topic._id}`} className="text-primary hover:text-primary-dark">View</Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentTopics;
