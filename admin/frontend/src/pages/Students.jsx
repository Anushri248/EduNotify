import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import Table from '../components/Common/Table';
import StudentForm from '../components/Students/StudentForm';
import StudentView from '../components/Students/StudentView';
import ConfirmDeleteModal from '../components/Common/ConfirmDeleteModal';
import { FaEye, FaEdit, FaTrash, FaBan, FaCheckCircle } from 'react-icons/fa';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [modalState, setModalState] = useState({ type: null, data: null });
  
  const { user } = useContext(AuthContext);

  const fetchStudents = async (pageNum = 1, searchKeyword = '') => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      // Added timestamp to prevent browser caching of GET request
      const { data } = await axios.get(
        `${API_BASE}/api/students?page=${pageNum}&keyword=${searchKeyword}&t=${new Date().getTime()}`,
        config
      );
      setStudents(data.students);
      setPages(data.pages);
      setPage(data.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents(page, keyword);
  }, [page, keyword]); // keyword changes trigger refetch, maybe debounce in production

  const toggleBanHandler = async (id) => {
    if (window.confirm('Are you sure you want to change the ban status of this student?')) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        await axios.patch(`${API_BASE}/api/students/${id}/ban`, {}, config);
        toast.success('Student status updated');
        fetchStudents(page, keyword);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error updating status');
      }
    }
  };

  const deleteHandler = async (id) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      await axios.delete(`${API_BASE}/api/students/${id}`, config);
      toast.success('Student deleted');
      fetchStudents(page, keyword);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting student');
    }
  };

  const columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Class', accessor: 'class' },
    { 
      header: 'Subjects Enrolled', 
      accessor: 'subjectsEnrolled',
      render: (row) => row.subjectsEnrolled ? row.subjectsEnrolled.join(', ') : ''
    },
    { 
      header: 'Created At', 
      accessor: 'createdAt',
      render: (row) => new Date(row.createdAt).toLocaleDateString()
    },
    {
      header: 'Status',
      accessor: 'isBanned',
      render: (row) => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${row.isBanned ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {row.isBanned ? 'BANNED' : 'VISIBLE'}
        </span>
      )
    },
    {
      header: 'Action',
      accessor: 'actions',
      render: (row) => (
        <div className="flex items-center space-x-2">
          <button className="bg-success text-white p-1 rounded hover:bg-green-700" title="View" onClick={() => {
              setModalState({ type: 'VIEW', data: row });
            }}>
            <FaEye />
          </button>
          <button 
            className="bg-success text-white p-1 rounded hover:bg-green-700" 
            title="Edit"
            onClick={() => {
              setModalState({ type: 'EDIT', data: row });
            }}
          >
            <FaEdit />
          </button>
          <button 
            className="bg-danger text-white p-1 rounded hover:bg-red-700" 
            title="Delete"
            onClick={() => {
              setModalState({ type: 'DELETE', data: row });
            }}
          >
            <FaTrash />
          </button>
          
          {row.isBanned ? (
            <button 
              className="bg-green-600 text-white px-2.5 py-1 rounded text-xs font-semibold hover:bg-green-700 transition-colors flex items-center gap-1 shadow-sm"
              title="Unban"
              onClick={() => toggleBanHandler(row._id)}
            >
              <FaCheckCircle className="text-[10px]" /> Unban
            </button>
          ) : (
            <button 
              className="bg-yellow-500 text-white px-2.5 py-1 rounded text-xs font-semibold hover:bg-yellow-600 transition-colors flex items-center gap-1 shadow-sm"
              title="Ban"
              onClick={() => toggleBanHandler(row._id)}
            >
              <FaBan className="text-[10px]" /> Ban
            </button>
          )}
        </div>
      )
    }
  ];

  const searchHandler = (e) => {
    e.preventDefault();
    setPage(1); // reset to page 1 on new search
    fetchStudents(1, keyword);
  };

  return (
    <div>
      {modalState.type === 'DELETE' && (
        <ConfirmDeleteModal
          itemName={`student ${modalState.data?.name}`}
          onCancel={() => setModalState({ type: null, data: null })}
          onConfirm={async () => {
            if (modalState.data) {
              await deleteHandler(modalState.data._id);
              setModalState({ type: null, data: null });
            }
          }}
        />
      )}

      {(modalState.type === 'ADD' || modalState.type === 'EDIT') && (
        <StudentForm
          student={modalState.data}
          onClose={() => setModalState({ type: null, data: null })}
          onSuccess={() => fetchStudents(page, keyword)}
        />
      )}

      {modalState.type === 'VIEW' && (
        <StudentView
          student={modalState.data}
          onClose={() => setModalState({ type: null, data: null })}
        />
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Students Lists</h1>
        <div className="space-x-4">
          <button className="btn-primary" onClick={() => setModalState({ type: 'ADD', data: null })}>ADD STUDENT</button>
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
            placeholder="Search..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="input-field py-1"
          />
          <button type="submit" className="hidden">Search</button>
        </form>
      </div>

      <Table 
        columns={columns} 
        data={students} 
        loading={loading} 
        page={page} 
        pages={pages} 
        onPageChange={setPage} 
      />
    </div>
  );
};

export default Students;
