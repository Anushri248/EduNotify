import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import Table from '../components/Common/Table';
import TopicForm from '../components/Common/TopicForm';
import TopicView from '../components/Common/TopicView';
import { FaEye, FaEdit, FaTrash, FaToggleOn, FaToggleOff } from 'react-icons/fa';

const Topics = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [modalMode, setModalMode] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  
  const { user } = useContext(AuthContext);

  const fetchTopics = async (pageNum = 1, searchKeyword = '') => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      const { data } = await axios.get(
        `${API_BASE}/api/topics?page=${pageNum}&keyword=${searchKeyword}`,
        config
      );
      setTopics(data.topics);
      setPages(data.pages);
      setPage(data.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching topics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics(page, keyword);
  }, [page, keyword]);

  const toggleStatusHandler = async (id) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      await axios.patch(`${API_BASE}/api/topics/${id}/toggle-status`, {}, config);
      toast.success('Topic status updated');
      fetchTopics(page, keyword);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating status');
    }
  };

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this topic?')) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        await axios.delete(`${API_BASE}/api/topics/${id}`, config);
        toast.success('Topic deleted');
        fetchTopics(page, keyword);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error deleting topic');
      }
    }
  };

  const viewHandler = (topic) => {
    setSelectedTopic(topic);
    setModalMode('VIEW');
  };
  const editHandler = (topic) => {
    setSelectedTopic(topic);
    setModalMode('EDIT');
  };

  const addHandler = () => {
    setSelectedTopic(null);
    setModalMode('ADD');
  };

  const handleSave = () => {
    setModalMode(null);
    fetchTopics(page, keyword);
  };

  const handleClose = () => {
    setModalMode(null);
    setSelectedTopic(null);
  };

  const columns = [
    { header: 'Topic Name', accessor: 'title' },
    { header: 'Subject', accessor: 'subject' },
    { 
      header: 'Created At', 
      accessor: 'createdAt',
      render: (row) => new Date(row.createdAt).toLocaleDateString()
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${row.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
          {row.status}
        </span>
      )
    },
    {
      header: 'Action',
      accessor: 'actions',
      render: (row) => (
        <div className="flex space-x-2">
          <button className="bg-success text-white p-1 rounded hover:bg-green-700" title="View"
           onClick={() => viewHandler(row)}>
            <FaEye />
          </button>
          <button 
            className="bg-success text-white p-1 rounded hover:bg-green-700" 
            title="Edit"
            onClick={() => editHandler(row)}
          >
            <FaEdit />
          </button>
          <button 
            className="bg-danger text-white p-1 rounded hover:bg-red-700" 
            title="Delete"
            onClick={() => deleteHandler(row._id)}
          >
            <FaTrash />
          </button>
          <button 
            className={`${row.status === 'Active' ? 'bg-gray-500' : 'bg-primary'} text-white p-1 rounded hover:opacity-80`} 
            title="Toggle Status"
            onClick={() => toggleStatusHandler(row._id)}
          >
            {row.status === 'Active' ? <FaToggleOff /> : <FaToggleOn />}
          </button>
        </div>
      )
    }
  ];

  const searchHandler = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTopics(1, keyword);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Topics</h1>
        <div className="space-x-4">
          <button className="btn-primary" onClick={addHandler}>ADD TOPICS</button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Show</span>
          <select className="border-gray-300 rounded-md text-sm focus:ring-primary focus:border-primary">
            <option>10</option>
            <option>25</option>
            <option>50</option>
          </select>
          <span className="text-sm text-gray-600">entries</span>
        </div>
        
        <form onSubmit={searchHandler} className="flex">
          <input
            type="text"
            placeholder="Search topics..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="input-field py-1"
          />
          <button type="submit" className="hidden">Search</button>
        </form>
      </div>

      <Table 
        columns={columns} 
        data={topics} 
        loading={loading} 
        page={page} 
        pages={pages} 
        onPageChange={setPage} 
      />

      { (modalMode === 'ADD' || modalMode === 'EDIT') && (
        <TopicForm 
          isOpen={true}
          onClose={handleClose}
          topic={selectedTopic}
          onSave={handleSave}
          token={user?.token}
        />
      )}

      { modalMode === 'VIEW' && (
        <TopicView 
          topic={selectedTopic}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default Topics;
