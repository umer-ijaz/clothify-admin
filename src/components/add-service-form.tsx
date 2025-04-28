"use client";

import type React from "react";

import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import { PlusCircle, X, ArrowLeft, ImageIcon, Loader2 } from "lucide-react";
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

  // Remove a sub image
  const removeSubImage = (index: number) => {
    setSubImages(subImages.filter((_, i) => i !== index));
    setSubImagePreviews(subImagePreviews.filter((_, i) => i !== index));
  };

  // Upload an image to Firebase Storage
  const uploadImage = async (file: File, path: string) => {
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

      // Add service to Firestore
      await addDoc(collection(db, "services"), {
        name: serviceName,
        details: serviceDetails,
        mainImage: mainImageUrl,
        subImages: subImageUrls,
        createdAt: new Date(),
      });

      // Reset form
      setServiceName("");
      setServiceDetails("");
      setMainImage(null);
      setMainImagePreview(null);
      setSubImages([]);
      setSubImagePreviews([]);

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
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center mb-4">
        <button
          onClick={onCancel}
          className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-medium">Add New Service</h2>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <X className="h-5 w-5 text-red-500" />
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
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Service Name*
            </Label>
            <Input
              id="serviceName"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Enter service name"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <Label
              htmlFor="serviceDetails"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Service Details*
            </Label>
            <Textarea
              id="serviceDetails"
              value={serviceDetails}
              onChange={(e) => setServiceDetails(e.target.value)}
              placeholder="Enter service details"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[150px]"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label
              htmlFor="mainImage"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Main Image*
            </Label>
            <div className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="file"
                id="mainImage"
                accept="image/*"
                onChange={handleMainImageChange}
                className="hidden"
              />
              <label
                htmlFor="mainImage"
                className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
              >
                {mainImagePreview ? (
                  <div className="relative w-full h-full">
                    <img
                      src={mainImagePreview || "/placeholder.svg"}
                      alt="Main service preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setMainImage(null);
                        setMainImagePreview(null);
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
                      Click to select a main image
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
            <Label
              htmlFor="subImages"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Additional Images (Optional)
            </Label>
            <div className="border-2 border-dashed rounded-lg p-4 bg-gray-50">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                {subImagePreviews.map((preview, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-md overflow-hidden border border-gray-200"
                  >
                    <img
                      src={preview || "/placeholder.svg"}
                      alt={`Sub image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeSubImage(index)}
                      className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"
                      aria-label="Remove image"
                    >
                      <X className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-center aspect-square border-2 border-gray-300 border-dashed rounded-md hover:bg-gray-100 transition-colors">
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
                    className="cursor-pointer text-center p-4"
                  >
                    <PlusCircle className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">Add More</p>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 bg-white text-black"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Adding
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
