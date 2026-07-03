import React, { useState, useContext } from 'react';
import axios from 'axios';
import API_BASE from '../../api';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import BaseModal from '../Common/BaseModal';

const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'];

const defaultForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  class: '',
  subjectsEnrolled: [],
  status: 'Active',
};

const StudentForm = ({ onClose, onSuccess, student }) => {
  const [form, setForm] = useState(() => {
    if (student) {
      return {
        name: student.name || '',
        email: student.email || '',
        phone: student.phone || '',
        password: '',
        class: student.class || '',
        subjectsEnrolled: student.subjectsEnrolled || [],
        status: student.isBanned ? 'Blocked' : 'Active',
      };
    }
    return defaultForm;
  });
  const [loading, setLoading] = useState(false);
  const { user } = useContext(AuthContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSubject = (subject) => {
    setForm((prev) => ({
      ...prev,
      subjectsEnrolled: prev.subjectsEnrolled.includes(subject)
        ? prev.subjectsEnrolled.filter((s) => s !== subject)
        : [...prev.subjectsEnrolled, subject],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.phone || (!student && !form.password) || !form.class) {
      return toast.error('Please fill in all required fields.');
    }
    if (form.subjectsEnrolled.length === 0) {
      return toast.error('Please select at least one subject.');
    }

    setLoading(true);
    try {
      if (student) {
        await axios.put(
          `${API_BASE}/api/students/${student._id}`,
          form,
          { headers: { Authorization: `Bearer ${user.token}` } }
        );
        toast.success('student updated successfully!');
      } else {
        await axios.post(
          `${API_BASE}/api/students`,
          form,
          { headers: { Authorization: `Bearer ${user.token}` } }
        );
        toast.success('student added successfully!');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${student ? 'update' : 'add'} student`);
    } finally {
      setLoading(false);
    }
  };

  const footer = (
    <>
      <button
        type="button"
        onClick={onClose}
        disabled={loading}
        className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleSubmit} // Using onClick instead of type="submit" because it's outside the form now, or we can keep it inside if we don't use the BaseModal footer.
        disabled={loading}
        className="px-5 py-2 text-sm rounded-lg bg-pink-600 text-white font-semibold hover:bg-pink-700 transition-colors disabled:opacity-60"
      >
        {loading ? 'Saving...' : student ? 'Update student' : 'Add student'}
      </button>
    </>
  );

  return (
    <BaseModal 
      title={student ? 'Edit student' : 'Add New student'}
      onClose={onClose}
      footer={footer}
      maxWidth="max-w-lg"
    >
      <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Anushri Sharma"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="student@example.com"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="9876543210"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password {!student && <span className="text-red-500">*</span>}
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder={student ? "Leave blank to keep current password" : "Min. 6 characters"}
            required={!student}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
        </div>

        {/* Class */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Class <span className="text-red-500">*</span>
          </label>
          <select
            name="class"
            value={form.class}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          >
            <option value="">-- Select Class --</option>
            <option value="11th Science">11th Science</option>
            <option value="12th Science">12th Science</option>
          </select>
        </div>

        {/* Subjects Multi-Select (checkbox style) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subjects Enrolled <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((subject) => {
              const selected = form.subjectsEnrolled.includes(subject);
              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => toggleSubject(subject)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    selected
                      ? 'bg-pink-600 text-white border-pink-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-pink-400'
                  }`}
                >
                  {subject}
                </button>
              );
            })}
          </div>
          {form.subjectsEnrolled.length > 0 && (
            <p className="text-xs text-gray-400 mt-1">
              Selected: {form.subjectsEnrolled.join(', ')}
            </p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
          >
            <option value="Active">Active</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>
      </form>
    </BaseModal>
  );
};

export default StudentForm;
