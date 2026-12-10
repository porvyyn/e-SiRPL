export default function LoadingSpinner({ size = 'md', text = 'Memuat...' }) {
  const sizes = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-14 h-14' };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className={`${sizes[size]} rounded-full border-4 border-[#EDE9FE] border-t-[#6D5DF6] animate-spin`}
        role="status"
        aria-label="Memuat"
      />
      {text && <p className="text-sm text-gray-400">{text}</p>}
    </div>
  );
}
