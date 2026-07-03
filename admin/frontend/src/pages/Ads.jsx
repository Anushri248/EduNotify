import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import Table from '../components/Common/Table';
import { FaEdit, FaTrash } from 'react-icons/fa';

const Ads = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  
  const { user } = useContext(AuthContext);

  const fetchAds = async (pageNum = 1) => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };
      const { data } = await axios.get(
        `${API_BASE}/api/ads?page=${pageNum}`,
        config
      );
      setAds(data.ads);
      setPages(data.pages);
      setPage(data.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching ads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAds(page);
  }, [page]);

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this ad?')) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        await axios.delete(`${API_BASE}/api/ads/${id}`, config);
        toast.success('Ad deleted');
        fetchAds(page);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error deleting ad');
      }
    }
  };

  const columns = [
    { header: 'Ad Title', accessor: 'title' },
    { 
      header: 'Banner', 
      accessor: 'imageUrl',
      render: (row) => (
        <img src={row.imageUrl} alt={row.title} className="h-10 w-20 object-cover rounded" />
      )
    },
    { 
      header: 'Link URL', 
      accessor: 'linkUrl',
      render: (row) => (
        <a href={row.linkUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
          {row.linkUrl.substring(0, 20)}...
        </a>
      )
    },
    { header: 'Click Count', accessor: 'totalClicks' },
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
          <button className="bg-success text-white p-1 rounded hover:bg-green-700" title="Edit">
            <FaEdit />
          </button>
          <button 
            className="bg-danger text-white p-1 rounded hover:bg-red-700" 
            title="Delete"
            onClick={() => deleteHandler(row._id)}
          >
            <FaTrash />
          </button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Advertisements</h1>
        <button className="btn-primary">ADD ADS</button>
      </div>

      <Table 
        columns={columns} 
        data={ads} 
        loading={loading} 
        page={page} 
        pages={pages} 
        onPageChange={setPage} 
      />
    </div>
  );
};

export default Ads;
