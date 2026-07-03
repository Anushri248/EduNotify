import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import Table from '../components/Common/Table';
import RichTextEditor from '../components/Common/RichTextEditor';
import { 
  FaPaperPlane, 
  FaUsers, 
  FaEnvelopeOpen, 
  FaExclamationCircle, 
  FaPlus, 
  FaTimes, 
  FaSpinner, 
  FaChevronRight, 
  FaChevronLeft, 
  FaCheckCircle,
  FaEye,
  FaSync,
  FaTrash
} from 'react-icons/fa';

const SUBJECT_OPTIONS = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'];
const EMAIL_TYPES = ['Announcement', 'Study Material', 'Test Notification', 'General Update'];

const defaultForm = {
  title: '',
  body: '',
  emailType: 'Announcement',
  resourceLink: '',
  attachmentLink: '',
  targetClasses: [],
  targetSubjects: [],
};

const EmailNotifications = () => {
  const [stats, setStats] = useState({
    totalEmailsSent: 0,
    activeStudents: 0,
    emailsSentToday: 0,
    failedDeliveries: 0,
  });
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  // Compose Modal States
  const [showModal, setShowModal] = useState(false);
  const [wizardStep, setWizardStep] = useState(1); // 1 = Compose, 2 = Target Selection, 3 = Final Confirmation
  const [form, setForm] = useState(defaultForm);
  const [previewStudents, setPreviewStudents] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

  // Details and Delete Modal States
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsEmail, setDetailsEmail] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { user } = useContext(AuthContext);

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/emails/stats', config);
      setStats(data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchHistory = async (pageNum = 1) => {
    try {
      setHistoryLoading(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`http://localhost:5000/api/emails/history?page=${pageNum}`, config);
      setHistory(data.notifications);
      setPages(data.pages);
      setPage(data.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching history logs');
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchHistory(page);
  }, [page]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleBodyChange = (htmlContent) => {
    setForm(prev => ({ ...prev, body: htmlContent }));
  };

  const toggleClassSelection = (className) => {
    setForm(prev => ({
      ...prev,
      targetClasses: prev.targetClasses.includes(className)
        ? prev.targetClasses.filter(c => c !== className)
        : [...prev.targetClasses, className]
    }));
  };

  const toggleSubjectSelection = (subjectName) => {
    setForm(prev => ({
      ...prev,
      targetSubjects: prev.targetSubjects.includes(subjectName)
        ? prev.targetSubjects.filter(s => s !== subjectName)
        : [...prev.targetSubjects, subjectName]
    }));
  };

  // Fetch recipients preview when target criteria changes
  const fetchPreview = async (currentForm) => {
    try {
      setPreviewLoading(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      
      const classQuery = currentForm.targetClasses.join(',');
      const subjectQuery = currentForm.targetSubjects.join(',');

      const { data } = await axios.get(
        `http://localhost:5000/api/emails/eligible?classes=${classQuery}&subjects=${subjectQuery}`, 
        config
      );
      setPreviewStudents(data.students);
    } catch (error) {
      console.error('Error fetching preview recipients:', error);
      toast.error('Failed to query eligible recipient list');
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    if (showModal && wizardStep === 2) {
      fetchPreview(form);
    }
  }, [form.targetClasses, form.targetSubjects, wizardStep, showModal]);

  const handleNextStep = () => {
    if (wizardStep === 1) {
      if (!form.title || !form.body || !form.emailType) {
        return toast.error('Please fill in all required email content fields.');
      }
      setWizardStep(2);
    } else if (wizardStep === 2) {
      if (form.targetClasses.length === 0) {
        return toast.error('Please select at least one Target Class (11th or 12th Science).');
      }
      if (form.targetSubjects.length === 0) {
        return toast.error('Please select at least one Target Subject.');
      }
      if (previewStudents.length === 0) {
        return toast.error('No active matching students will receive this email. Please adjust target criteria.');
      }
      setWizardStep(3);
    }
  };

  const handlePrevStep = () => {
    if (wizardStep > 1) {
      setWizardStep(prev => prev - 1);
    }
  };

  const handleSendEmail = async () => {
    try {
      setSendingEmail(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/emails/send', form, config);
      toast.success('Email notifications delivered successfully!');
      
      // Reset flow
      setShowModal(false);
      setWizardStep(1);
      setForm(defaultForm);
      setPreviewStudents([]);
      
      // Refresh lists
      fetchStats();
      fetchHistory(1);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to dispatch email notifications');
    } finally {
      setSendingEmail(false);
    }
  };

  const fetchEmailDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setShowDetailsModal(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`http://localhost:5000/api/emails/${id}/details`, config);
      setDetailsEmail(data);
      // optionally refresh history if statuses changed
      fetchHistory(page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch email details');
      setShowDetailsModal(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const deleteEmailLog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this email log? This action cannot be undone.')) return;
    try {
      setDeleteLoading(true);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`http://localhost:5000/api/emails/${id}`, config);
      toast.success('Email log deleted successfully');
      if (showDetailsModal) setShowDetailsModal(false);
      fetchHistory(page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete email log');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = [
    { header: 'Subject / Title', accessor: 'title' },
    { 
      header: 'Type', 
      accessor: 'emailType',
      render: (row) => {
        const typeColors = {
          'Announcement': 'bg-pink-100 text-pink-800 border-pink-200',
          'Study Material': 'bg-blue-100 text-blue-800 border-blue-200',
          'Test Notification': 'bg-purple-100 text-purple-800 border-purple-200',
          'General Update': 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return (
          <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full border ${typeColors[row.emailType] || 'bg-gray-100 text-gray-800'}`}>
            {row.emailType}
          </span>
        );
      }
    },
    { 
      header: 'Audience Target', 
      accessor: 'targetClasses',
      render: (row) => (
        <div className="text-xs space-y-0.5">
          <div><strong className="text-gray-500">Class:</strong> {row.targetClasses.join(', ') || 'All'}</div>
          <div><strong className="text-gray-500">Subjects:</strong> {row.targetSubjects.join(', ') || 'All'}</div>
        </div>
      )
    },
    { 
      header: 'Recipients Count', 
      accessor: 'recipientsCount',
      render: (row) => (
        <span className="font-semibold text-gray-900">{row.recipientsCount} active students</span>
      )
    },
    { 
      header: 'Sent At', 
      accessor: 'createdAt',
      render: (row) => new Date(row.createdAt).toLocaleString()
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${row.status === 'Success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {row.status.toUpperCase()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: '_id',
      render: (row) => (
        <div className="flex gap-2">
          <button 
            onClick={() => fetchEmailDetails(row._id)}
            className="text-blue-600 hover:text-blue-800 transition-colors p-1"
            title="View Details"
          >
            <FaEye size={16} />
          </button>
          <button 
            onClick={() => deleteEmailLog(row._id)}
            className="text-red-600 hover:text-red-800 transition-colors p-1"
            title="Delete Log"
            disabled={deleteLoading}
          >
            <FaTrash size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">Manage announcements, study materials, and subject notices for students.</p>
        </div>
        <button 
          onClick={() => {
            setForm(defaultForm);
            setWizardStep(1);
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold px-4 py-2 rounded-lg shadow-sm transition-all"
        >
          <FaPlus size={14} /> COMPOSE EMAIL
        </button>
      </div>

      {/* Stats Cards Section */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm animate-pulse h-28"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Emails Sent</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.totalEmailsSent}</h3>
            </div>
            <div className="p-3.5 bg-pink-50 text-pink-600 rounded-lg">
              <FaPaperPlane size={20} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Students</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.activeStudents}</h3>
            </div>
            <div className="p-3.5 bg-blue-50 text-blue-600 rounded-lg">
              <FaUsers size={20} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Emails Sent Today</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.emailsSentToday}</h3>
            </div>
            <div className="p-3.5 bg-purple-50 text-purple-600 rounded-lg">
              <FaEnvelopeOpen size={20} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Failed Deliveries</p>
              <h3 className="text-2xl font-bold text-red-600 mt-1">{stats.failedDeliveries}</h3>
            </div>
            <div className="p-3.5 bg-red-50 text-red-600 rounded-lg">
              <FaExclamationCircle size={20} />
            </div>
          </div>

        </div>
      )}

      {/* Sent History Log */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-xl overflow-hidden p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Email History & Sent Notifications</h2>
        <Table 
          columns={columns}
          data={history}
          loading={historyLoading}
          page={page}
          pages={pages}
          onPageChange={setPage}
        />
      </div>

      {/* Compose & Targets & Confirmation Modal Wizard */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Compose Email Notification</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`h-2 w-2 rounded-full ${wizardStep >= 1 ? 'bg-pink-600' : 'bg-gray-200'}`}></span>
                  <span className="text-xs font-semibold text-gray-500">Step 1: Content</span>
                  <span className="text-gray-300">&bull;</span>
                  <span className={`h-2 w-2 rounded-full ${wizardStep >= 2 ? 'bg-pink-600' : 'bg-gray-200'}`}></span>
                  <span className="text-xs font-semibold text-gray-500">Step 2: Targets</span>
                  <span className="text-gray-300">&bull;</span>
                  <span className={`h-2 w-2 rounded-full ${wizardStep >= 3 ? 'bg-pink-600' : 'bg-gray-200'}`}></span>
                  <span className="text-xs font-semibold text-gray-500">Step 3: Confirm</span>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                disabled={sendingEmail}
              >
                <FaTimes size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto">
              
              {/* STEP 1: Compose Email Content */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Email Title / Subject <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleInputChange}
                      placeholder="e.g. Physics Formula Sheet & Study Reference Notes"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Email Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="emailType"
                        value={form.emailType}
                        onChange={handleInputChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                      >
                        {EMAIL_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Optional Study Material / Resource Link
                      </label>
                      <input 
                        type="url"
                        name="resourceLink"
                        value={form.resourceLink}
                        onChange={handleInputChange}
                        placeholder="https://drive.google.com/..."
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Optional Attachment / Download Link
                    </label>
                    <input 
                      type="url"
                      name="attachmentLink"
                      value={form.attachmentLink}
                      onChange={handleInputChange}
                      placeholder="https://example.com/file.pdf"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Email Message Body (Rich Text) <span className="text-red-500">*</span>
                    </label>
                    <RichTextEditor 
                      value={form.body}
                      onChange={handleBodyChange}
                      placeholder="Write your beautiful email content here..."
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Target Selection & Realtime Preview */}
              {wizardStep === 2 && (
                <div className="space-y-6">
                  
                  {/* Targets Filtering */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-5 rounded-xl border border-gray-200">
                    
                    {/* Class Selectors */}
                    <div>
                      <h4 className="text-sm font-bold text-gray-800 mb-2.5">Class Selection</h4>
                      <div className="space-y-2">
                        {['11th Science', '12th Science'].map(cls => (
                          <label key={cls} className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={form.targetClasses.includes(cls)}
                              onChange={() => toggleClassSelection(cls)}
                              className="rounded text-pink-600 focus:ring-pink-500 h-4 w-4"
                            />
                            <span className="text-sm text-gray-700 font-medium">{cls}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Subject Filter Selectors */}
                    <div>
                      <h4 className="text-sm font-bold text-gray-800 mb-2.5">Subject Enrolled Filter</h4>
                      <div className="flex flex-wrap gap-2">
                        {SUBJECT_OPTIONS.map(subj => {
                          const isSelected = form.targetSubjects.includes(subj);
                          return (
                            <button
                              key={subj}
                              type="button"
                              onClick={() => toggleSubjectSelection(subj)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                isSelected 
                                  ? 'bg-pink-600 border-pink-600 text-white shadow-sm' 
                                  : 'bg-white border-gray-300 text-gray-600 hover:border-pink-300'
                              }`}
                            >
                              {subj}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* Recipient Real-time Preview */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                    
                    <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-gray-800">Recipients Preview List</h4>
                      {previewLoading ? (
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <FaSpinner className="animate-spin text-pink-600" /> Resolving list...
                        </div>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pink-100 text-pink-800">
                          {previewStudents.length} active students matched
                        </span>
                      )}
                    </div>

                    <div className="p-4 max-h-[220px] overflow-y-auto space-y-2.5">
                      {previewStudents.length === 0 ? (
                        <div className="text-center py-6 text-sm text-gray-400 font-medium">
                          No active students found matching the selected class and subject targets.
                        </div>
                      ) : (
                        previewStudents.map((stud, idx) => (
                          <div key={stud._id || idx} className="flex justify-between items-center text-xs p-2.5 bg-gray-50 border border-gray-100 rounded-lg hover:border-gray-200">
                            <div>
                              <strong className="text-gray-800 font-bold">{stud.name}</strong>
                              <span className="text-gray-400 mx-2">|</span>
                              <span className="text-gray-500 font-medium">{stud.email}</span>
                            </div>
                            <div className="flex gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wide text-[9px] font-bold">
                                {stud.class}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-100 uppercase tracking-wide text-[9px] font-bold">
                                {stud.subjectsEnrolled.slice(0, 2).join(', ')}
                                {stud.subjectsEnrolled.length > 2 && '...'}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                  </div>

                </div>
              )}

              {/* STEP 3: Final Send Confirmation overlay */}
              {wizardStep === 3 && (
                <div className="py-8 text-center space-y-4">
                  <div className="inline-flex p-4 bg-yellow-50 text-yellow-600 rounded-full mb-2">
                    <FaPaperPlane size={36} className="animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Are you sure you want to send this email?</h3>
                  <div className="max-w-md mx-auto text-sm text-gray-500 space-y-2 leading-relaxed">
                    <p>
                      This notification will be dispatched immediately to <span className="font-semibold text-gray-800">{previewStudents.length} active students</span> enrolled in target criteria.
                    </p>
                    <p className="text-xs bg-red-50 text-red-700 p-2.5 rounded-lg border border-red-100 font-semibold uppercase tracking-wide">
                      Notice: Banned or Blocked students are excluded automatically.
                    </p>
                  </div>
                  
                  {/* Miniature Content Card */}
                  <div className="max-w-md mx-auto border border-gray-200 rounded-xl p-4 bg-gray-50 text-left text-xs mt-6 space-y-1.5 shadow-sm">
                    <div><strong className="text-gray-500">Subject:</strong> {form.title}</div>
                    <div><strong className="text-gray-500">Type:</strong> {form.emailType}</div>
                    <div><strong className="text-gray-500">Target Audience:</strong> {form.targetClasses.join(', ')} ({form.targetSubjects.join(', ')})</div>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
              <div>
                {wizardStep > 1 && (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={sendingEmail}
                    className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors font-semibold"
                  >
                    <FaChevronLeft size={10} /> Back
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={sendingEmail}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors font-semibold"
                >
                  Cancel
                </button>
                
                {wizardStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex items-center gap-1.5 px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold rounded-lg text-sm transition-all"
                  >
                    Next <FaChevronRight size={10} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendEmail}
                    disabled={sendingEmail}
                    className="flex items-center gap-1.5 px-6 py-2 bg-pink-600 hover:bg-pink-700 disabled:bg-pink-400 text-white font-semibold rounded-lg text-sm transition-all shadow-md"
                  >
                    {sendingEmail ? (
                      <>
                        <FaSpinner className="animate-spin" /> Dispatching...
                      </>
                    ) : (
                      <>
                        <FaCheckCircle /> Send Email
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col">
            
            {/* Details Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900">Email Delivery Details</h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => fetchEmailDetails(detailsEmail._id)}
                  disabled={detailsLoading || !detailsEmail}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  <FaSync className={detailsLoading ? 'animate-spin' : ''} size={12} /> Refresh Statuses
                </button>
                <button 
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1.5"
                >
                  <FaTimes size={18} />
                </button>
              </div>
            </div>

            {/* Details Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto">
              {detailsLoading && !detailsEmail ? (
                <div className="flex justify-center items-center py-20">
                  <FaSpinner className="animate-spin text-pink-600" size={32} />
                </div>
              ) : detailsEmail ? (
                <div className="space-y-6">
                  {/* Email Info Card */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Subject</p>
                        <p className="text-sm font-bold text-gray-900">{detailsEmail.title}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Type & Status</p>
                        <div className="flex gap-2 items-center">
                          <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">{detailsEmail.emailType}</span>
                          <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${detailsEmail.status === 'Success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {detailsEmail.status.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Sent By</p>
                        <p className="text-sm text-gray-700">Admin</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Sent Date</p>
                        <p className="text-sm text-gray-700">{new Date(detailsEmail.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Body Preview */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-2">Message Content</h3>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 max-h-40 overflow-y-auto text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: detailsEmail.body }} />
                  </div>

                  {/* Recipients List */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-2">Recipients Delivery Status</h3>
                    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex justify-between items-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <span>Student Email</span>
                        <span>Delivery Status</span>
                      </div>
                      <div className="max-h-[300px] overflow-y-auto divide-y divide-gray-100">
                        {detailsEmail.recipients.map((rec, idx) => (
                          <div key={idx} className="flex justify-between items-center p-3 hover:bg-gray-50 transition-colors">
                            <div>
                              <p className="text-sm font-bold text-gray-900">{rec.name}</p>
                              <p className="text-xs text-gray-500">{rec.email}</p>
                            </div>
                            <div>
                              <span className={`px-2.5 py-1 inline-flex text-xs font-bold rounded-full border ${
                                rec.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' : 
                                rec.status === 'Failed' ? 'bg-red-50 text-red-700 border-red-200' : 
                                'bg-yellow-50 text-yellow-700 border-yellow-200'
                              }`}>
                                {rec.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-10 text-gray-500">Failed to load details.</div>
              )}
            </div>

            {/* Details Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
              {detailsEmail && (
                <button
                  onClick={() => deleteEmailLog(detailsEmail._id)}
                  disabled={deleteLoading}
                  className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-lg text-sm transition-colors"
                >
                  <FaTrash size={12} /> Delete Entire Log
                </button>
              )}
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-5 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg text-sm transition-colors ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default EmailNotifications;
