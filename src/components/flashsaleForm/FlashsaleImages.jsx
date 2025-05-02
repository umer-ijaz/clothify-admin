import React from "react"
import { ImageIcon, Plus, X } from "lucide-react"

function FlashsaleImages({
  mainImage,
  mainImagePreview,
  additionalImagePreviews,
  handleMainImageChange,
  handleAdditionalImagesChange,
  removeAdditionalImage,
  additionalImages, // Pass this to display count correctly
}) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center mb-4">
        <ImageIcon className="h-5 w-5 mr-2 text-blue-600" />
        <h2 className="text-lg font-medium">Images</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="mainImage" className="block text-sm font-medium text-gray-700 mb-2">
            Main Product Image*
          </label>
          <div className="flex items-center">
            <input
              type="file"
              id="mainImage"
              accept="image/*"
              onChange={handleMainImageChange}
              className="hidden"
            />
            <label
              htmlFor="mainImage"
              className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Choose File
            </label>
            <span className="ml-3 text-sm text-gray-500">
              {mainImage ? mainImage.name : mainImagePreview ? "Image selected" : "No file chosen"}
            </span>
          </div>
          {mainImagePreview && (
            <div className="mt-3 relative w-32 h-32 rounded-md overflow-hidden border border-gray-200">
              <img
                src={mainImagePreview || "/placeholder.svg"}
                alt="Main product"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="additionalImages" className="block text-sm font-medium text-gray-700 mb-2">
            Additional Images
          </label>
          <div className="flex items-center">
            <input
              type="file"
              id="additionalImages"
              accept="image/*"
              multiple
              onChange={handleAdditionalImagesChange}
              className="hidden"
            />
            <label
              htmlFor="additionalImages"
              className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Choose Files
            </label>
            <span className="ml-3 text-sm text-gray-500">
              {/* Use additionalImages.length for accurate count of newly selected files */}
              {additionalImages.length > 0 ? `${additionalImages.length} file(s) selected` : "No files chosen"}
            </span>
          </div>

          {additionalImagePreviews.length > 0 && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {additionalImagePreviews.map((preview, index) => (
                <div key={index} className="relative w-full aspect-square rounded-md overflow-hidden border border-gray-200">
                  <img
                    src={preview || "/placeholder.svg"}
                    alt={`Product view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeAdditionalImage(index)}
                    className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4 text-gray-600" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FlashsaleImages