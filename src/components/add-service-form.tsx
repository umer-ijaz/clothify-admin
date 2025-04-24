"use client"

import type React from "react"

import { useState } from "react"
import { collection, addDoc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Textarea } from "../../components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Label } from "../../components/ui/label"
import { PlusCircle, X, Upload, ArrowLeft } from "lucide-react"
import { db, storage } from "../firebase/config"

interface AddServiceFormProps {
  onServiceAdded: () => void
  onCancel: () => void
}

export default function AddServiceForm({ onServiceAdded, onCancel }: AddServiceFormProps) {
  const [serviceName, setServiceName] = useState("")
  const [serviceDetails, setServiceDetails] = useState("")
  const [mainImage, setMainImage] = useState<File | null>(null)
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null)
  const [subImages, setSubImages] = useState<File[]>([])
  const [subImagePreviews, setSubImagePreviews] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Handle main image selection
  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setMainImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setMainImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle sub images selection
  const handleSubImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files)
      setSubImages((prev) => [...prev, ...filesArray])

      // Create previews for all new images
      filesArray.forEach((file) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          setSubImagePreviews((prev) => [...prev, e.target?.result as string])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  // Remove a sub image
  const removeSubImage = (index: number) => {
    setSubImages(subImages.filter((_, i) => i !== index))
    setSubImagePreviews(subImagePreviews.filter((_, i) => i !== index))
  }

  // Upload an image to Firebase Storage
  const uploadImage = async (file: File, path: string) => {
    const storageRef = ref(storage, path)
    await uploadBytes(storageRef, file)
    return getDownloadURL(storageRef)
  }

  // Submit the form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!serviceName || !serviceDetails || !mainImage) {
      alert("Please fill in all required fields and upload a main image.")
      return
    }

    setIsLoading(true)

    try {
      // Upload main image
      const mainImageUrl = await uploadImage(mainImage, `services/${serviceName}/main-${Date.now()}`)

      // Upload sub images
      const subImageUrls = await Promise.all(
        subImages.map((file, index) => uploadImage(file, `services/${serviceName}/sub-${index}-${Date.now()}`)),
      )

      // Add service to Firestore
      await addDoc(collection(db, "services"), {
        name: serviceName,
        details: serviceDetails,
        mainImage: mainImageUrl,
        subImages: subImageUrls,
        createdAt: new Date(),
      })

      // Reset form
      setServiceName("")
      setServiceDetails("")
      setMainImage(null)
      setMainImagePreview(null)
      setSubImages([])
      setSubImagePreviews([])

      // Notify parent component
      onServiceAdded()
    } catch (error) {
      console.error("Error adding service:", error)
      alert("There was an error adding the service. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="max-w-5xl m-auto">
      <CardHeader>
        <div className="flex items-center">
          <Button variant="ghost" size="sm" onClick={onCancel} className="mr-2">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <CardTitle>Add New Service</CardTitle>
            <CardDescription>Fill in the details below to add a new service to your website.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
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
              className="min-h-[150px]"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Main Image</Label>
            <div className="p-6 text-center border-2 border-gray-300 border-dashed rounded-lg">
              {mainImagePreview ? (
                <div className="relative">
                  <img
                    src={mainImagePreview || "/placeholder.svg"}
                    alt="Main service preview"
                    className="mx-auto max-h-[200px] object-contain"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setMainImage(null)
                      setMainImagePreview(null)
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <Upload className="w-12 h-12 mb-2 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500">Click to upload or drag and drop</p>
                  <Input
                    id="mainImage"
                    type="file"
                    accept="image/*"
                    onChange={handleMainImageChange}
                    className="hidden"
                  />
                  <Button type="button" variant="outline" onClick={() => document.getElementById("mainImage")?.click()}>
                    Select Main Image
                  </Button>
                </div>
              )}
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
                      onClick={() => removeSubImage(index)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                <div className="flex items-center justify-center h-24 border border-gray-200 rounded-md">
                  <Input
                    id="subImages"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSubImagesChange}
                    className="hidden"
                  />
                  <Button type="button" variant="ghost" onClick={() => document.getElementById("subImages")?.click()}>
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
              {isLoading ? "Adding Service..." : "Add Service"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
