import React, { useRef, useEffect } from 'react';
import { 
  FaBold, 
  FaItalic, 
  FaUnderline, 
  FaListUl, 
  FaListOl, 
  FaHeading, 
  FaEraser 
} from 'react-icons/fa';

const RichTextEditor = ({ value, onChange, placeholder }) => {
  const editorRef = useRef(null);

  // Sync initial value only if editor is empty
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const executeCommand = (command, argument = null) => {
    document.execCommand(command, false, argument);
    handleInput();
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-pink-400 focus-within:border-transparent transition-all">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 px-3 py-2 flex flex-wrap gap-1.5 items-center">
        <button
          type="button"
          onClick={() => executeCommand('bold')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors"
          title="Bold"
        >
          <FaBold size={13} />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('italic')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors"
          title="Italic"
        >
          <FaItalic size={13} />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('underline')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors"
          title="Underline"
        >
          <FaUnderline size={13} />
        </button>
        <div className="w-px h-5 bg-gray-300 mx-1"></div>
        <button
          type="button"
          onClick={() => executeCommand('insertUnorderedList')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors"
          title="Bullet List"
        >
          <FaListUl size={13} />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('insertOrderedList')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors"
          title="Numbered List"
        >
          <FaListOl size={13} />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('formatBlock', '<h2>')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors flex items-center"
          title="Heading"
        >
          <FaHeading size={13} />
          <span className="text-[10px] font-bold ml-0.5">2</span>
        </button>
        <div className="w-px h-5 bg-gray-300 mx-1"></div>
        <button
          type="button"
          onClick={() => executeCommand('removeFormat')}
          className="p-1.5 text-gray-600 rounded hover:bg-gray-200 hover:text-gray-900 transition-colors"
          title="Clear Formatting"
        >
          <FaEraser size={13} />
        </button>
      </div>

      {/* Content Editable Body */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="p-4 min-h-[160px] max-h-[300px] overflow-y-auto outline-none text-sm prose max-w-none text-gray-800 bg-white"
        placeholder={placeholder}
        style={{
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      />
    </div>
  );
};

export default RichTextEditor;
