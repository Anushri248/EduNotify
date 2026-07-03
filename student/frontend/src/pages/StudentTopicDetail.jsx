import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentAuthContext } from '../context/StudentAuthContext';
import { toast } from 'react-toastify';

const StudentTopicDetail = () => {
  const { id } = useParams();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10); // 10 seconds
  const { student } = useContext(StudentAuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopic = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${student.token}` },
        };
        const res = await axios.get(`${API_BASE}/api/student/topics/${id}`, config);
        setTopic(res.data.data);
        
        // Ensure we check if it is already completed. We need to check student.completedTopics but 
        // the API doesn't return whether THIS student completed it yet. We'll rely on the dashboard
        // data or update the API to return `isCompleted`
        setIsCompleted(res.data.data.isCompleted || student.completedTopics?.includes(id));
      } catch (error) {
        if (error.response?.status === 403) {
          toast.error("You are not enrolled in this subject");
          navigate('/student/topics');
        } else {
          toast.error('Failed to load topic details');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTopic();
  }, [id, student, navigate]);

  useEffect(() => {
    let timer;
    let interval;
    if (topic && !isCompleted) {
      interval = setInterval(() => {
         setTimeLeft((prev) => {
           if (prev <= 1) {
             clearInterval(interval);
             return 0;
           }
           return prev - 1;
         });
      }, 1000);

      timer = setTimeout(async () => {
        try {
          const config = {
            headers: { Authorization: `Bearer ${student.token}` },
          };
          await axios.post(`${API_BASE}/api/student/topics/${id}/complete`, {}, config);
          setIsCompleted(true);
          toast.success("Topic marked as completed!");
        } catch (error) {
          console.error("Failed to mark topic as completed", error);
        }
      }, 10000); // 10 seconds
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (interval) clearInterval(interval);
    };
  }, [topic, isCompleted, id, student.token]);

  if (loading) return <div className="text-center py-10">Loading Topic...</div>;
  if (!topic) return <div className="text-center py-10 text-red-500">Topic not found</div>;

  return (
    <div className="bg-white rounded-lg shadow max-w-4xl mx-auto">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">{topic.title}</h2>
          {isCompleted ? (
            <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded-full flex items-center">
              <span className="mr-1">✓</span> Completed
            </span>
          ) : (
            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-500 font-medium mb-1">
                Reading time required: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
              <div className="w-32 bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div 
                   className="bg-primary h-2.5 transition-all duration-1000 ease-linear" 
                   style={{ width: `${((120 - timeLeft) / 120) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
        <div className="mt-2 flex space-x-4 text-sm text-gray-500">
          <span><span className="font-semibold text-gray-700">Subject:</span> {topic.subject}</span>
          <span><span className="font-semibold text-gray-700">Created:</span> {new Date(topic.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
          <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{topic.description}</p>
        </div>
        
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Content</h3>
          <div className="prose max-w-none text-gray-700 bg-gray-50 p-4 rounded-lg min-h-[200px]" dangerouslySetInnerHTML={{__html: topic.content}} />
        </div>
        
        {topic.materials && topic.materials.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Materials</h3>
            <ul className="list-disc pl-5 space-y-1">
              {topic.materials.map((mat, idx) => (
                <li key={idx}>
                  <a href={mat} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                     Material {idx + 1}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="mt-8">
           <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900 font-medium">
              ← Back to Topics
           </button>
        </div>
      </div>
    </div>
  );
};

export default StudentTopicDetail;
