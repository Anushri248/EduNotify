import React from 'react';
import BaseModal from './BaseModal';

const ConfirmDeleteModal = ({ title = 'Confirm Delete', message, onConfirm, onCancel, itemName = 'this item' }) => {
  const footer = (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors font-semibold"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="px-5 py-2 text-sm rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors shadow-sm"
      >
        Delete
      </button>
    </>
  );

  return (
    <BaseModal title={title} onClose={onCancel} footer={footer}>
      <p className="text-sm text-gray-500 mb-2 leading-relaxed">
        {message || `Are you sure you want to delete ${itemName}? This action cannot be undone.`}
      </p>
    </BaseModal>
  );
};

export default ConfirmDeleteModal;
