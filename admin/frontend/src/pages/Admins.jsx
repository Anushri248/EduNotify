import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import Table from '../components/Common/Table';
import { FaEdit, FaTrash } from 'react-icons/fa';

const Admins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [keyword, setKeyword] = useState('');
  
  const { user } = useContext(AuthContext);

  const fetchAdmins = async (pageNum = 1, searchKeyword = '') => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      const { data } = await axios.get(
        `${API_BASE}/api/admins?page=${pageNum}&keyword=${searchKeyword}`,
        config
      );
      setAdmins(data.admins);
      setPages(data.pages);
      setPage(data.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching admins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins(page, keyword);
  }, [page, keyword]);

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this admin?')) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        await axios.delete(`${API_BASE}/api/admins/${id}`, config);
        toast.success('Admin deleted');
        fetchAdmins(page, keyword);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error deleting admin');
      }
    }
  };

  const columns = [
    { header: 'Admin Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { 
      header: 'Role', 
      accessor: 'role',
      render: (row) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
          row.role === 'Super Admin' ? 'bg-purple-100 text-purple-800' : 
          row.role === 'Editor' ? 'bg-blue-100 text-blue-800' : 
          'bg-gray-100 text-gray-800'
        }`}>
          {row.role}
        </span>
      )
    },
    { 
      header: 'Last Login', 
      accessor: 'lastLogin',
      render: (row) => row.lastLogin ? new Date(row.lastLogin).toLocaleString() : 'Never'
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${row.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {row.status}
        </span>
      )
    },
    {
      header: 'Action',
      accessor: 'actions',
      render: (row) => (
        <div className="flex space-x-2">
          <button className="bg-success text-white p-1 rounded hover:bg-green-700" title="Edit">
            <FaEdit />
          </button>
          <button 
            className="bg-danger text-white p-1 rounded hover:bg-red-700 disabled:opacity-50" 
            title="Delete"
            onClick={() => deleteHandler(row._id)}
            disabled={row._id === user._id}
          >
            <FaTrash />
          </button>
        </div>
      )
    }
  ];

  const searchHandler = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAdmins(1, keyword);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Admin Users</h1>
        <button className="btn-primary">ADD ADMIN</button>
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
            placeholder="Search admins..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="input-field py-1"
          />
          <button type="submit" className="hidden">Search</button>
        </form>
      </div>

      <Table 
        columns={columns} 
        data={admins} 
        loading={loading} 
        page={page} 
        pages={pages} 
        onPageChange={setPage} 
      />
    </div>
  );
};

export default Admins;
