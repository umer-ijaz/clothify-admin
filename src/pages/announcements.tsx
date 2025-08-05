"use client";

import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { Save, Plus, Trash2, Pencil } from "lucide-react";

export default function Announcement() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const snapshot = await getDocs(collection(db, "announcements"));
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setAnnouncements(data);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  };

  const handleChange = (index, field, value) => {
    const updated = [...announcements];
    updated[index][field] = value;
    setAnnouncements(updated);
  };

  const handleAdd = () => {
    setAnnouncements([
      ...announcements,
      { title: "", message: "", isNew: true },
    ]);
  };

  const handleRemove = async (index) => {
    const item = announcements[index];
    const updated = announcements.filter((_, i) => i !== index);
    setAnnouncements(updated);

    if (item.id) {
      try {
        await deleteDoc(doc(db, "announcements", item.id));
      } catch (error) {
        console.error("Error deleting announcement:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      for (const item of announcements) {
        const trimmedTitle = item.title.trim();
        const trimmedMessage = item.message.trim();

        if (!trimmedTitle || !trimmedMessage) continue;

        if (item.id) {
          await updateDoc(doc(db, "announcements", item.id), {
            title: trimmedTitle,
            message: trimmedMessage,
            updatedAt: serverTimestamp(),
          });
        } else {
          await addDoc(collection(db, "announcements"), {
            title: trimmedTitle,
            message: trimmedMessage,
            createdAt: serverTimestamp(),
          });
        }
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      fetchAnnouncements();
    } catch (error) {
      console.error("Error saving announcements:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <main className="max-w-4xl px-4 py-12 mx-auto sm:px-6 lg:px-8">
        <div className="overflow-hidden bg-white">
          <div className="p-8 text-black">
            <h2 className="text-3xl font-bold">Manage Announcements</h2>
            <p className="mt-2 text-black">
              Create, edit, or remove announcements for your store
            </p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {announcements.map((announcement, index) => (
                <div
                  key={announcement.id || index}
                  className="relative p-4 space-y-4 border border-gray-200 rounded-lg"
                >
                  <div className="absolute flex space-x-2 top-2 right-2">
                    {announcements.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemove(index)}
                        className="text-red-500 hover:text-red-700"
                        title="Remove"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                      Title
                    </label>
                    <input
                      type="text"
                      value={announcement.title || ""}
                      onChange={(e) =>
                        handleChange(index, "title", e.target.value)
                      }
                      placeholder="Enter announcement title"
                      className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                      Message
                    </label>
                    <textarea
                      rows={4}
                      value={announcement.message || ""}
                      onChange={(e) =>
                        handleChange(index, "message", e.target.value)
                      }
                      placeholder="Write the announcement message..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAdd}
                className="flex items-center px-4 py-2 text-blue-600 border border-blue-400 rounded-md hover:bg-blue-50"
              >
                <Plus className="w-5 h-5 mr-1" /> Add Announcement
              </button>

              <div className="flex items-center justify-end space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center px-8 py-3 space-x-2 text-white transition-transform bg-blue-500 rounded-lg disabled:opacity-50 hover:scale-105"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-b-2 border-white rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>Save All</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {success && (
              <div className="p-4 mt-6 border border-green-200 rounded-lg bg-green-50">
                <div className="flex items-center">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
                    ✅
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-green-800">
                      Announcements saved successfully!
                    </p>
                    <p className="mt-1 text-sm text-green-600">
                      Your updates are now live.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
