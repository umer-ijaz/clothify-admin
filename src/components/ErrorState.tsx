"use client";

import { X } from "lucide-react";

type ErrorStateProps = {
  message: string;
};

export const ErrorState = ({ message }: ErrorStateProps) => {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="p-8 text-center bg-white rounded-lg shadow-md">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full">
          <X className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-lg font-medium text-red-500">{message}</p>
      </div>
    </div>
  );
};
