import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
const noop = () => Promise.resolve();
const DEFAULT_FORM = { title: '', image: '', badgeType: 0 };

const Modal = forwardRef(({ onCreateMovie = noop, onUpdateMovie = noop }, ref) => {
  const [modal, setModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef(null);

  const resetForm = () => {
    setFormData(DEFAULT_FORM);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsEdit(false);
    setEditId(null);
    setFormError('');
  };

  const closeModal = () => {
    setModal(false);
    resetForm();
  };

  const openCreateModal = () => {
    resetForm();
    setModal(true);
  };

  const openEditModal = (movie) => {
    if (!movie) return;
    setIsEdit(true);
    setEditId(movie.id);
    setFormData({
      title: movie.title ?? '',
      image: movie.image ?? '',
      badgeType: movie.badgeType ?? 0,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setModal(true);
    setFormError('');
  };

  useImperativeHandle(ref, () => ({
    openCreate: openCreateModal,
    openEdit: openEditModal,
  }));

  const handleFiles = (fileList) => {
    const file = fileList?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result }));
      setFormError('');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files?.length) {
      handleFiles(event.dataTransfer.files);
    }
  };

  const handleFileInputChange = (event) => {
    handleFiles(event.target.files);
    event.target.value = '';
  };

  const isFormValid = formData.title.trim() && formData.image.trim();

  const handleSubmit = async () => {
    if (!isFormValid) {
      setFormError('Judul dan poster wajib diisi.');
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFormError('');
    const payload = {
      title: formData.title.trim(),
      image: formData.image.trim(),
      badgeType: parseInt(formData.badgeType, 10) || 0,
    };

    try {
      if (isEdit) {
        await onUpdateMovie(editId, payload);
      } else {
        await onCreateMovie(payload);
      }
      closeModal();
    } catch (error) {
      setFormError(
        error?.message ?? 'Terjadi kesalahan saat menyimpan data film.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className='px-16 flex justify-between items-center mb-6'>
        <h2 className='text-2xl font-bold text-white'>Manage Movies</h2>
        <div
          onClick={openCreateModal}
          className='py-3 px-6 bg-white text-black cursor-pointer rounded-xl hover:bg-gray-100 transition'
        >
          + Create Movie
        </div>
      </div>
      {modal && (
        <div
          className='fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50'
          onClick={closeModal}
        >
          <div
            className='bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-700'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex justify-between items-center mb-6'>
              <h2 className='text-2xl font-bold text-white'>
                {isEdit ? 'Edit Movie' : 'Create New Movie'}
              </h2>
              <button
                onClick={closeModal}
                className='text-gray-400 hover:text-white text-3xl leading-none'
              >
                ×
              </button>
            </div>

            {formError && (
              <div className='mb-4 rounded-lg border border-red-500 bg-red-500/10 px-3 py-2 text-sm text-red-200'>
                {formError}
              </div>
            )}

            <div className='space-y-4 mb-6'>
              <div>
                <label className='block text-sm font-medium mb-2 text-gray-300'>
                  Title
                </label>
                <input
                  type='text'
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    setFormError('');
                  }}
                  placeholder='Enter movie title'
                  className='w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 text-white'
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-2 text-gray-300'>
                  Poster
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-lg px-4 py-6 text-center cursor-pointer transition-colors ${
                    isDragging ? 'border-blue-500 bg-gray-800/60' : 'border-gray-700 bg-gray-800'
                  }`}
                >
                  <p className='text-sm text-gray-300'>
                    Drag & drop image atau klik untuk memilih
                  </p>
                  {formData.image && (
                    <div className='mt-4 flex flex-col items-center gap-2'>
                      <img
                        src={formData.image}
                        alt='preview'
                        className='w-32 h-32 object-cover rounded-md border border-gray-700'
                      />
                      <span className='text-xs text-gray-400'>File siap digunakan</span>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  onChange={handleFileInputChange}
                  className='hidden'
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-2 text-gray-300'>
                  Badge Type
                </label>
                <select
                  value={formData.badgeType}
                  onChange={(e) => {
                    setFormData({ ...formData, badgeType: e.target.value });
                    setFormError('');
                  }}
                  className='w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 text-white'
                >
                  <option value={0}>No Badge</option>
                  <option value={1}>Episode Baru</option>
                  <option value={2}>Top 10</option>
                </select>
              </div>
            </div>

            <div className='flex justify-end gap-3'>
              <button
                onClick={closeModal}
                className='px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition'
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`px-6 py-2 rounded-lg text-white transition ${
                  isSubmitting
                    ? 'bg-blue-900 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? 'Menyimpan...' : isEdit ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default Modal;
