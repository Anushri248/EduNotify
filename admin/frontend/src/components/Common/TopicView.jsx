import React, { useRef } from 'react';
import { FaTimes, FaExpand } from 'react-icons/fa';

const TopicView = ({ topic, onClose }) => {
  const contentRef = useRef(null);

  if (!topic) return null;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (contentRef.current.requestFullscreen) {
        contentRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            View Topic: {topic.title}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 transition-colors">
            <FaTimes size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Title</label>
              <div className="text-lg font-semibold text-gray-800">{topic.title}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Subject</label>
              <div className="text-lg text-gray-800">{topic.subject}</div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Short Description</label>
            <div className="text-gray-800 bg-gray-50 p-4 rounded border">{topic.description}</div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-500">Full Content</label>
              <button 
                onClick={toggleFullscreen}
                className="flex items-center text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100 transition-colors"
              >
                <FaExpand className="mr-2" /> View Fullscreen
              </button>
            </div>
            <div 
              ref={contentRef}
              className="border p-6 rounded bg-white overflow-y-auto w-full h-full"
              style={{ minHeight: '400px' }}
              dangerouslySetInnerHTML={{ __html: topic.content }}
            ></div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors shadow"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopicView;
