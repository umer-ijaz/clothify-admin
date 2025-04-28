"use client";

import React from "react";
import { useAuth } from "../contexts/AuthContext";
import AboutUsForm from "../components/AboutUsForm";
import { Info, AlertCircle} from "lucide-react";

function AboutUs() {
  const { currentUser, loading } = useAuth();
  const isAdmin = currentUser?.uid === "WgZpB5OscZQO4XHuic8FSDOYWFF3";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading about us...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <Info className="h-6 w-6 mr-2 text-blue-600" />
        <h1 className="text-2xl font-bold tracking-tight">
          About Us Management
        </h1>
      </div>

      {isAdmin ? (
        <AboutUsForm />
      ) : (
        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-md flex items-start">
          <AlertCircle className="h-6 w-6 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-medium text-red-800">Access Denied</h3>
            <p className="text-red-700 mt-2">
              You do not have permission to edit About Us content. Please
              contact an administrator for assistance.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AboutUs;
