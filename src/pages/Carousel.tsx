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
import { Loader2 } from "lucide-react";

const Carousel = () => {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<{ id: string; url: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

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
      await saveCarouselImageData(imageId, url);
      setImages((prev) => [...prev, { id: imageId, url }]);
      setFile(null);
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
    <div style={{ margin: "20px", padding: "20px" }}>
      <h1 style={{ marginBottom: "20px" }}>Carousel Manager</h1>

      {/* Upload Section */}
      <div
        style={{ margin: "20px 0", padding: "20px", border: "1px solid #ccc" }}
      >
        <div>
          <label style={{ display: "block", marginBottom: "10px" }}>
            {preview ? (
              <div>
                <img
                  src={preview || "/placeholder.svg"}
                  alt="Preview"
                  style={{ maxHeight: "150px", marginBottom: "10px" }}
                />
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setFile(null);
                  }}
                  style={{ marginLeft: "10px" }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <p className="cursor-pointer">Click to select an image</p>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </label>

          <div style={{ marginTop: "10px" }}>
            <div>
              {file ? (
                <>
                  <p>{file.name}</p>
                  <p>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </>
              ) : (
                <p>No file selected</p>
              )}
            </div>
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                backgroundColor: "#0000ff",
                color: "white",
                padding: "10px 20px",
                border: "none",
                marginTop: "10px",
                cursor: !file || uploading ? "not-allowed" : "pointer",
                opacity: !file || uploading ? 0.5 : 1,
              }}
            >
              {uploading ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                    style={{ marginRight: "5px" }}
                  />
                  Uploading...
                </>
              ) : (
                "Upload Image"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Image Grid */}
      <div style={{ margin: "20px 0" }}>
        <h2 style={{ marginBottom: "15px" }}>Uploaded Images</h2>
        {loading ? (
          <p>Loading images...</p>
        ) : images.length === 0 ? (
          <p>No images found.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "20px",
            }}
          >
            {images.map(({ id, url }) => (
              <div
                key={id}
                style={{
                  border: "1px solid #ccc",
                  padding: "10px",
                  borderRadius: "4px",
                }}
              >
                <img
                  src={url || "/placeholder.svg"}
                  alt="Carousel"
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    marginBottom: "10px",
                  }}
                />
                <div>
                  {deleteConfirm === id ? (
                    <div>
                      <button
                        onClick={() => handleDelete(id, url)}
                        style={{
                          backgroundColor: "#ff0000",
                          color: "white",
                          padding: "5px 10px",
                          border: "none",
                          marginRight: "10px",
                        }}
                      >
                        Confirm Delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        style={{ padding: "5px 10px" }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(id)}
                      style={{
                        backgroundColor: "#ff0000",
                        color: "white",
                        padding: "5px 10px",
                        border: "none",
                        width: "100%",
                      }}
                    >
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
  );
};

export default Carousel;
