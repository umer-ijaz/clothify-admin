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
import CarouselTitle from "../components/carouselTitle";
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
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <ImageIcon className="w-6 h-6 mr-2 text-blue-600" />
        <h1 className="text-2xl font-bold tracking-tight">Carousel Manager</h1>
      </div>
      <CarouselTitle />

      {/* Upload Section */}
      <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center mb-4">
          <Upload className="w-5 h-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Upload New Image</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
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
                className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
              >
                {preview ? (
                  <div className="relative w-full h-full">
                    <img
                      src={preview || "/placeholder.svg"}
                      alt="Preview"
                      className="object-contain w-full h-full"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                      }}
                      className="absolute p-1 bg-white rounded-full shadow-sm top-2 right-2 hover:bg-gray-100"
                      aria-label="Remove image"
                    >
                      <X className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-12 h-12 mx-auto text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                      Click to select an image
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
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
                className="block mb-1 text-sm font-medium text-gray-700"
              >
                Product ID
                <div className="text-sm text-gray-500">
                  Enter product Id which can be found during editing of product
                  or creating of product
                </div>
              </label>
              <input
                type="text"
                id="image-title"
                value={imageTitle}
                required
                onChange={(e) => setImageTitle(e.target.value)}
                placeholder="Enter product Id"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {file && (
              <div className="p-4 mb-4 rounded-md bg-blue-50">
                <h3 className="mb-2 text-sm font-medium text-blue-800">
                  File Information
                </h3>
                <p className="mb-1 text-sm text-blue-700">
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
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Image Grid */}
      <div className="overflow-hidden bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="flex items-center text-lg font-medium">
            <ImageIcon className="w-5 h-5 mr-2 text-blue-600" />
            Carousel Images
          </h2>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-12 text-center">
              <Loader2 className="w-8 h-8 mx-auto mb-4 text-blue-500 animate-spin" />
              <p className="text-gray-500">Loading images...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="py-12 text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
              <p className="mb-2 text-lg text-gray-500">
                No carousel images found
              </p>
              <p className="text-gray-400">
                Upload your first image using the form above
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {images.map(({ id, url, title }) => (
                <div
                  key={id}
                  className="overflow-hidden transition-shadow bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md"
                >
                  <div className="relative flex items-center justify-center aspect-video">
                    <img
                      src={url || "/placeholder.svg"}
                      alt={title || "Carousel image"}
                      className="object-cover w-1/2 h-full"
                    />
                  </div>
                  <div className="p-4">
                    {deleteConfirm === id ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleDelete(id, url)}
                          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-red-600 text-xs font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-md border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(id)}
                        className="w-full inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-gray-100 text-xs font-medium text-gray-700 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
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
