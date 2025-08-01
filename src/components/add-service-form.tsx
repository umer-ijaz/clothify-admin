"use client";
import type React from "react";
import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import {
  PlusCircle,
  X,
  ArrowLeft,
  ImageIcon,
  Loader2,
  Video,
} from "lucide-react";
import { db, storage } from "../firebase/config";

interface AddServiceFormProps {
  onServiceAdded: () => void;
  onCancel: () => void;
}

export default function AddServiceForm({
  onServiceAdded,
  onCancel,
}: AddServiceFormProps) {
  const [serviceName, setServiceName] = useState("");
  const [serviceDetails, setServiceDetails] = useState("");
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [subImages, setSubImages] = useState<File[]>([]);
  const [subImagePreviews, setSubImagePreviews] = useState<string[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle main image selection
  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setMainImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setMainImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle sub images selection
  const handleSubImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSubImages((prev) => [...prev, ...filesArray]);
      // Create previews for all new images
      filesArray.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          setSubImagePreviews((prev) => [...prev, e.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Handle video selection
  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Check file size (limit to 100MB)
      if (file.size > 100 * 1024 * 1024) {
        setError("Video file size must be less than 100MB");
        return;
      }

      // Check file type
      if (!file.type.startsWith("video/")) {
        setError("Please select a valid video file");
        return;
      }

      setVideo(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setVideoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  // Remove a sub image
  const removeSubImage = (index: number) => {
    setSubImages(subImages.filter((_, i) => i !== index));
    setSubImagePreviews(subImagePreviews.filter((_, i) => i !== index));
  };

  // Remove video
  const removeVideo = () => {
    setVideo(null);
    setVideoPreview(null);
  };

  // Upload an image to Firebase Storage
  const uploadImage = async (file: File, path: string) => {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  };

  // Upload video to Firebase Storage
  const uploadVideo = async (file: File, path: string) => {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  };

  // Submit the form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!serviceName || !serviceDetails || !mainImage) {
      setError("Please fill in all required fields and upload a main image.");
      return;
    }

    setIsLoading(true);
    try {
      // Upload main image
      const mainImageUrl = await uploadImage(
        mainImage,
        `services/${serviceName}/main-${Date.now()}`
      );

      // Upload sub images
      const subImageUrls = await Promise.all(
        subImages.map((file, index) =>
          uploadImage(
            file,
            `services/${serviceName}/sub-${index}-${Date.now()}`
          )
        )
      );

      // Upload video if exists
      let videoUrl = null;
      if (video) {
        videoUrl = await uploadVideo(
          video,
          `services/${serviceName}/video-${Date.now()}`
        );
      }

      // Add service to Firestore
      await addDoc(collection(db, "services"), {
        name: serviceName,
        details: serviceDetails,
        mainImage: mainImageUrl,
        subImages: subImageUrls,
        video: videoUrl,
        createdAt: new Date(),
      });

      // Reset form
      setServiceName("");
      setServiceDetails("");
      setMainImage(null);
      setMainImagePreview(null);
      setSubImages([]);
      setSubImagePreviews([]);
      setVideo(null);
      setVideoPreview(null);

      // Notify parent component
      onServiceAdded();
    } catch (error) {
      console.error("Error adding service:", error);
      setError("There was an error adding the service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <button
          onClick={onCancel}
          className="p-2 mr-4 transition-colors rounded-full hover:bg-gray-100"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-medium">Add New Service</h2>
      </div>

      {error && (
        <div className="p-4 mb-6 border-l-4 border-red-500 rounded-md bg-red-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <X className="w-5 h-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label
              htmlFor="serviceName"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Service Name*
            </Label>
            <Input
              id="serviceName"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Enter service name"
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <Label
              htmlFor="serviceDetails"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Service Details*
            </Label>
            <Textarea
              id="serviceDetails"
              value={serviceDetails}
              onChange={(e) => setServiceDetails(e.target.value)}
              placeholder="Enter service details"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[150px] white-space: pre-wrap"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label
              htmlFor="mainImage"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Main Image*
            </Label>
            <div className="flex flex-col items-center justify-center h-64 p-4 transition-colors border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
              <input
                type="file"
                id="mainImage"
                accept="image/*"
                onChange={handleMainImageChange}
                className="hidden"
              />
              <label
                htmlFor="mainImage"
                className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
              >
                {mainImagePreview ? (
                  <div className="relative w-full h-full">
                    <img
                      src={mainImagePreview || "/placeholder.svg"}
                      alt="Main service preview"
                      className="object-contain w-full h-full"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setMainImage(null);
                        setMainImagePreview(null);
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
                      Click to select a main image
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
            <Label
              htmlFor="video"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Service Video (Optional)
            </Label>
            <div className="p-4 border-2 border-dashed rounded-lg bg-gray-50">
              {videoPreview ? (
                <div className="relative">
                  <video
                    src={videoPreview}
                    controls
                    className="w-full rounded-md max-h-64"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <button
                    type="button"
                    onClick={removeVideo}
                    className="absolute p-1 bg-white rounded-full shadow-sm top-2 right-2 hover:bg-gray-100"
                    aria-label="Remove video"
                  >
                    <X className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <input
                    type="file"
                    id="video"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="hidden"
                  />
                  <label htmlFor="video" className="cursor-pointer">
                    <Video className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-500">
                      Click to select a video
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      MP4, MOV, AVI up to 100MB
                    </p>
                  </label>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label
              htmlFor="subImages"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Additional Images (Optional)
            </Label>
            <div className="p-4 border-2 border-dashed rounded-lg bg-gray-50">
              <div className="grid grid-cols-2 gap-4 mb-4 sm:grid-cols-3 md:grid-cols-4">
                {subImagePreviews.map((preview, index) => (
                  <div
                    key={index}
                    className="relative overflow-hidden border border-gray-200 rounded-md aspect-square"
                  >
                    <img
                      src={preview || "/placeholder.svg"}
                      alt={`Sub image ${index + 1}`}
                      className="object-cover w-full h-full"
                    />
                    <button
                      type="button"
                      onClick={() => removeSubImage(index)}
                      className="absolute p-1 bg-white rounded-full shadow-sm top-1 right-1 hover:bg-gray-100"
                      aria-label="Remove image"
                    >
                      <X className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-center transition-colors border-2 border-gray-300 border-dashed rounded-md aspect-square hover:bg-gray-100">
                  <input
                    type="file"
                    id="subImages"
                    accept="image/*"
                    multiple
                    onChange={handleSubImagesChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="subImages"
                    className="p-4 text-center cursor-pointer"
                  >
                    <PlusCircle className="w-8 h-8 mx-auto text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">Add More</p>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 space-x-3 border-t border-gray-200">
          <Button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-black bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding
                Service...
              </>
            ) : (
              <>Add Service</>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
