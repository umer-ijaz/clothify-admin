"use client";

import React from "react";
import { useAuth } from "../contexts/AuthContext";
import AboutUsForm from "../components/AboutUsForm";

function AboutUs() {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.uid === "WgZpB5OscZQO4XHuic8FSDOYWFF3";

  return (
    <div className="container px-6 py-8 mx-auto">
      <h1 className="mb-6 text-3xl font-bold">About Us Management</h1>
      
      {isAdmin ? (
        <AboutUsForm />
      ) : (
        <div className="py-8 text-center text-red-500">
          You do not have permission to edit About Us content.
        </div>
      )}
    </div>
  );
}

export default AboutUs;
