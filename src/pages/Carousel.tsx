"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  uploadCarouselImage,
  deleteCarouselImage,
  saveCarouselImageData,
  getCarouselImages,
  deleteCarouselImageData,
} from "../firebase/carouselService";
import { v4 as uuidv4 } from "uuid";
import {
  Loader2,
  Upload,
  ImageIcon,
  X,
  Trash2,
  AlertTriangle,
} from "lucide-react";

const Carousel = () => {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<
    { id: string; url: string; title?: string }[]
  >([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageTitle, setImageTitle] = useState("");

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const data = await getCarouselImages();
        setImages(data);
      } catch (error) {
        console.error("Error fetching carousel images:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  useEffect(() => {
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreview(null);
      setImageTitle("");
    }
  }, [file]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    try {
      setUploading(true);
      const imageId = uuidv4();
      const url = await uploadCarouselImage(file);
      await saveCarouselImageData(imageId, url, imageTitle);
      setImages((prev) => [...prev, { id: imageId, url, title: imageTitle }]);
      setFile(null);
      setImageTitle("");
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, url: string) => {
    try {
      const path = decodeURIComponent(
        new URL(url).pathname.split("/o/")[1].split("?")[0]
      );
      await deleteCarouselImage(path);
      await deleteCarouselImageData(id);
      setImages((prev) => prev.filter((img) => img.id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed.");
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <ImageIcon className="h-6 w-6 mr-2 text-blue-600" />
        <h1 className="text-2xl font-bold tracking-tight">Carousel Manager</h1>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center mb-4">
          <Upload className="h-5 w-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Upload New Image</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image Preview
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors ${
                preview ? "border-blue-300" : "border-gray-300"
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="carousel-image-upload"
              />
              <label
                htmlFor="carousel-image-upload"
                className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
              >
                {preview ? (
                  <div className="relative w-full h-full">
                    <img
                      src={preview || "/placeholder.svg"}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                      }}
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"
                      aria-label="Remove image"
                    >
                      <X className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                      Click to select an image
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div>
            <div className="mb-4">
              <label
                htmlFor="image-title"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Image Title (Optional)
              </label>
              <input
                type="text"
                id="image-title"
                value={imageTitle}
                onChange={(e) => setImageTitle(e.target.value)}
                placeholder="Enter a title for this image"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {file && (
              <div className="bg-blue-50 rounded-md p-4 mb-4">
                <h3 className="text-sm font-medium text-blue-800 mb-2">
                  File Information
                </h3>
                <p className="text-sm text-blue-700 mb-1">
                  <span className="font-medium">Name:</span> {file.name}
                </p>
                <p className="text-sm text-blue-700">
                  <span className="font-medium">Size:</span>{" "}
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className={`w-full inline-flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium text-white ${
                !file || uploading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Image
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Image Grid */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium flex items-center">
            <ImageIcon className="h-5 w-5 mr-2 text-blue-600" />
            Carousel Images
          </h2>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 mx-auto text-blue-500 animate-spin mb-4" />
              <p className="text-gray-500">Loading images...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                No carousel images found
              </p>
              <p className="text-gray-400">
                Upload your first image using the form above
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {images.map(({ id, url, title }) => (
                <div
                  key={id}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="aspect-video relative flex justify-center items-center">
                    <img
                      src={url || "/placeholder.svg"}
                      alt={title || "Carousel image"}
                      className="w-1/2 h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    {deleteConfirm === id ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleDelete(id, url)}
                          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-red-600 text-xs font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-md border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(id)}
                        className="w-full inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-gray-100 text-xs font-medium text-gray-700 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Carousel;
