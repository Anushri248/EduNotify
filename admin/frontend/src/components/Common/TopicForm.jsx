import React, { useState, useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import axios from 'axios';
import API_BASE from '../../api';
import { toast } from 'react-toastify';
import { FaTimes } from 'react-icons/fa';

const TopicForm = ({ isOpen, onClose, topic, onSave, token }) => {
  const editorRef = useRef(null);
  
  // Create a unique temporary folder ID for new topics to store uploads before saving
  const [tempFolderId, setTempFolderId] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    content: '',
    status: 'Active',
  });

  useEffect(() => {
    if (isOpen) {
      if (topic) {
        setFormData({
          title: topic.title || '',
          subject: topic.subject || '',
          description: topic.description || '',
          content: topic.content || '',
          status: topic.status || 'Active',
        });
        setTempFolderId(topic._id); // Use existing ID for uploads
      } else {
        setFormData({
          title: '',
          subject: '',
          description: '',
          content: '',
          status: 'Active',
        });
        // Generate a random ID for new topics to group their uploads
        setTempFolderId('draft_' + Date.now().toString(36) + Math.random().toString(36).substring(2));
      }
    }
  }, [isOpen, topic]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditorChange = (content) => {
    setFormData({ ...formData, content });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.subject || !formData.description || !formData.content) {
      return toast.error('Please fill all required fields');
    }

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      if (topic) {
        await axios.put(`${API_BASE}/api/topics/${topic._id}`, formData, config);
        toast.success('Topic updated successfully');
      } else {
        await axios.post(`${API_BASE}/api/topics`, formData, config);
        toast.success('Topic created successfully');
      }
      onSave();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving topic');
    }
  };

  const handleImageUpload = (blobInfo, progress) => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.withCredentials = false;
    xhr.open('POST', `${API_BASE}/api/upload`);

    xhr.upload.onprogress = (e) => {
      progress((e.loaded / e.total) * 100);
    };

    xhr.onload = () => {
      if (xhr.status === 403) {
        reject({ message: 'HTTP Error: ' + xhr.status, remove: true });
        return;
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        reject('HTTP Error: ' + xhr.status);
        return;
      }

      const json = JSON.parse(xhr.responseText);

      if (!json || typeof json.url !== 'string') {
        reject('Invalid JSON: ' + xhr.responseText);
        return;
      }

      resolve(json.url);
    };

    xhr.onerror = () => {
      reject('Image upload failed due to a XHR Transport error. Code: ' + xhr.status);
    };

    const formData = new FormData();
    formData.append('file', blobInfo.blob(), blobInfo.filename());
    formData.append('topicId', tempFolderId); // Group by topicId or draftId

    xhr.send(formData);
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            {topic ? 'Edit Topic' : 'Add New Topic'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 transition-colors">
            <FaTimes size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <form id="topicForm" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Topic Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="input-field w-full border border-gray-300 rounded p-2"
                  placeholder="Enter topic title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="input-field w-full border border-gray-300 rounded p-2"
                  required
                >
                  <option value="" disabled>Select a subject</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="English">English</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input-field w-full border border-gray-300 rounded p-2 h-20"
                placeholder="Brief summary of the topic"
                required
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Content *</label>
              <Editor
                apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
                onInit={(evt, editor) => editorRef.current = editor}
                value={formData.content}
                onEditorChange={handleEditorChange}
                init={{
                  height: 500,
                  menubar: true,
                  plugins: [
                    'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                    'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                    'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
                  ],
                  toolbar: 'undo redo | blocks fontfamily fontsize | ' +
                    'bold italic forecolor | alignleft aligncenter ' +
                    'alignright alignjustify | bullist numlist outdent indent | ' +
                    'table image media link | removeformat | help',
                  content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                  images_upload_handler: handleImageUpload,
                  automatic_uploads: true,
                  file_picker_types: 'file image media',
                  file_picker_callback: (cb, value, meta) => {
                    const input = document.createElement('input');
                    input.setAttribute('type', 'file');
                    input.setAttribute('accept', 'image/*');

                    input.addEventListener('change', (e) => {
                      const file = e.target.files[0];
                      const reader = new FileReader();
                      reader.addEventListener('load', () => {
                        const id = 'blobid' + (new Date()).getTime();
                        const blobCache = window.tinymce.activeEditor.editorUpload.blobCache;
                        const base64 = reader.result.split(',')[1];
                        const blobInfo = blobCache.create(id, file, base64);
                        blobCache.add(blobInfo);
                        cb(blobInfo.blobUri(), { title: file.name });
                      });
                      reader.readAsDataURL(file);
                    });
                    input.click();
                  },
                }}
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end space-x-4 bg-gray-50 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="topicForm"
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow"
          >
            {topic ? 'Save Changes' : 'Create Topic'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopicForm;
