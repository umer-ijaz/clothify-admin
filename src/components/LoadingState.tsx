"use client";

export const LoadingState = () => {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="p-8 text-center bg-white rounded-lg shadow-md">
        <div className="w-16 h-16 mx-auto mb-4 border-4 rounded-full border-t-indigo-500 border-r-indigo-500 border-b-gray-200 border-l-gray-200 animate-spin"></div>
        <p className="text-lg font-medium text-gray-700">Loading orders...</p>
      </div>
    </div>
  );
};
