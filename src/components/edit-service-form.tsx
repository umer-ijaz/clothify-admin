"use client";
import type React from "react";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { PlusCircle, X, ArrowLeft, Video, Loader2 } from "lucide-react";
import { db, storage } from "../firebase/config";

interface Service {
  id: string;
  name: string;
  details: string;
  mainImage: string;
  subImages: string[];
  video?: string;
  createdAt: any;
}

interface EditServiceFormProps {
  service: Service;
  onServiceUpdated: () => void;
  onCancel: () => void;
}

export default function EditServiceForm({
  service,
  onServiceUpdated,
  onCancel,
}: EditServiceFormProps) {
  const [serviceName, setServiceName] = useState(service.name);
  const [serviceDetails, setServiceDetails] = useState(service.details);
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string>(
    service.mainImage
  );
  const [subImages, setSubImages] = useState<File[]>([]);
  const [subImagePreviews, setSubImagePreviews] = useState<string[]>(
    service.subImages
  );
  const [existingSubImages, setExistingSubImages] = useState<string[]>(
    service.subImages
  );
  const [video, setVideo] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(
    service.video || null
  );
  const [existingVideo, setExistingVideo] = useState<string | null>(
    service.video || null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [mainImageChanged, setMainImageChanged] = useState(false);
  const [videoChanged, setVideoChanged] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle main image selection
  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setMainImage(file);
      setMainImageChanged(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        setMainImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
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
      setVideoChanged(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        setVideoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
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

  // Remove an existing sub image
  const removeExistingSubImage = (index: number) => {
    setExistingSubImages(existingSubImages.filter((_, i) => i !== index));
    setSubImagePreviews(subImagePreviews.filter((_, i) => i !== index));
  };

  // Remove a new sub image
  const removeNewSubImage = (index: number) => {
    const adjustedIndex = index - existingSubImages.length;
    if (adjustedIndex >= 0) {
      setSubImages(subImages.filter((_, i) => i !== adjustedIndex));
      setSubImagePreviews(subImagePreviews.filter((_, i) => i !== index));
    }
  };

  // Remove video
  const removeVideo = () => {
    setVideo(null);
    setVideoPreview(null);
    setExistingVideo(null);
    setVideoChanged(true);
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

    if (!serviceName || !serviceDetails) {
      setError("Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      let mainImageUrl = service.mainImage;
      let videoUrl = existingVideo;

      // Upload new main image if changed
      if (mainImageChanged && mainImage) {
        // Delete old main image if it exists
        try {
          const oldMainImageRef = ref(storage, service.mainImage);
          await deleteObject(oldMainImageRef);
        } catch (error) {
          console.error("Error deleting old main image:", error);
        }
        // Upload new main image
        mainImageUrl = await uploadImage(
          mainImage,
          `services/${serviceName}/main-${Date.now()}`
        );
      }

      // Handle video changes
      if (videoChanged) {
        // Delete old video if it exists
        if (service.video) {
          try {
            const oldVideoRef = ref(storage, service.video);
            await deleteObject(oldVideoRef);
          } catch (error) {
            console.error("Error deleting old video:", error);
          }
        }

        // Upload new video if provided
        if (video) {
          videoUrl = await uploadVideo(
            video,
            `services/${serviceName}/video-${Date.now()}`
          );
        } else {
          videoUrl = null;
        }
      }

      // Upload new sub images
      const newSubImageUrls = await Promise.all(
        subImages.map((file, index) =>
          uploadImage(
            file,
            `services/${serviceName}/sub-${
              existingSubImages.length + index
            }-${Date.now()}`
          )
        )
      );

      // Combine existing and new sub images
      const allSubImages = [...existingSubImages, ...newSubImageUrls];

      // Update service in Firestore
      const updateData: any = {
        name: serviceName,
        details: serviceDetails,
        mainImage: mainImageUrl,
        subImages: allSubImages,
        updatedAt: new Date(),
      };

      if (videoUrl !== undefined) {
        updateData.video = videoUrl;
      }

      await updateDoc(doc(db, "services", service.id), updateData);

      // Notify parent component
      onServiceUpdated();
    } catch (error) {
      console.error("Error updating service:", error);
      setError("There was an error updating the service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-5xl m-auto">
      <CardHeader>
        <div className="flex items-center">
          <Button variant="ghost" size="sm" onClick={onCancel} className="mr-2">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <CardTitle>Edit Service</CardTitle>
            <CardDescription>
              Update the details of your service.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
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
          <div className="space-y-2">
            <Label htmlFor="serviceName">Service Name</Label>
            <Input
              id="serviceName"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="Enter service name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceDetails">Service Details</Label>
            <Textarea
              id="serviceDetails"
              value={serviceDetails}
              onChange={(e) => setServiceDetails(e.target.value)}
              placeholder="Enter service details"
              className="min-h-[150px] white-space: pre-wrap"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Main Image</Label>
            <div className="p-6 text-center border-2 border-gray-300 border-dashed rounded-lg">
              <div className="relative">
                <img
                  src={mainImagePreview || "/placeholder.svg"}
                  alt="Main service preview"
                  className="mx-auto max-h-[200px] object-contain"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="absolute bg-transparent bottom-2 right-2"
                  onClick={() =>
                    document.getElementById("mainImageEdit")?.click()
                  }
                >
                  Change Image
                </Button>
              </div>
              <Input
                id="mainImageEdit"
                type="file"
                accept="image/*"
                onChange={handleMainImageChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Service Video (Optional)</Label>
            <div className="p-6 border-2 border-gray-300 border-dashed rounded-lg">
              {videoPreview ? (
                <div className="relative">
                  <video
                    src={videoPreview}
                    controls
                    className="w-full rounded-md max-h-64"
                    preload="metadata"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <div className="flex justify-center mt-4 space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        document.getElementById("videoEdit")?.click()
                      }
                    >
                      Change Video
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={removeVideo}
                    >
                      Remove Video
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <Video className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p className="mb-4 text-sm text-gray-500">
                    No video uploaded
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      document.getElementById("videoEdit")?.click()
                    }
                  >
                    Upload Video
                  </Button>
                </div>
              )}
              <Input
                id="videoEdit"
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Sub Images</Label>
            <div className="p-6 border-2 border-gray-300 border-dashed rounded-lg">
              <div className="grid grid-cols-2 gap-4 mb-4 md:grid-cols-3 lg:grid-cols-4">
                {subImagePreviews.map((preview, index) => (
                  <div key={index} className="relative">
                    <img
                      src={preview || "/placeholder.svg"}
                      alt={`Sub image ${index + 1}`}
                      className="object-cover w-full h-24 rounded-md"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute w-6 h-6 top-1 right-1"
                      onClick={() => {
                        if (index < existingSubImages.length) {
                          removeExistingSubImage(index);
                        } else {
                          removeNewSubImage(index);
                        }
                      }}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                <div className="flex items-center justify-center h-24 border border-gray-200 rounded-md">
                  <Input
                    id="subImagesEdit"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSubImagesChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      document.getElementById("subImagesEdit")?.click()
                    }
                  >
                    <PlusCircle className="w-6 h-6 mr-2" />
                    Add More
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating Service...
                </>
              ) : (
                "Update Service"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
