const ConfirmDialog = ({
  open,
  title,
  message,
  confirmText = 'Hapus',
  cancelText = 'Batal',
  onConfirm,
  onCancel,
  secondaryAction,
  onSecondary,
}) => {
  if (!open) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center px-4 py-6'>
      <div className='w-full max-w-md rounded-2xl bg-[#1f1f1f] p-6 shadow-2xl border border-gray-700'>
        <div className='space-y-4'>
          <div>
            <h3 className='text-xl font-semibold text-white'>{title}</h3>
            <p className='mt-1 text-sm text-gray-300'>{message}</p>
          </div>
          <div className='flex justify-end gap-3 flex-wrap'>
            <button
              onClick={onCancel}
              className='px-5 py-2 rounded-xl border border-gray-600 text-sm font-medium text-gray-200 hover:bg-gray-700 transition-colors'
            >
              {cancelText}
            </button>
            {secondaryAction && (
              <button
                onClick={onSecondary}
                className='px-5 py-2 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-500 transition-colors'
              >
                {secondaryAction.label}
              </button>
            )}
            <button
              onClick={onConfirm}
              className='px-5 py-2 rounded-xl bg-red-600 text-sm font-semibold text-white hover:bg-red-500 transition-colors'
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
