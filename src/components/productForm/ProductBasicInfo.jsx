"use client"

import { Package } from "lucide-react"

function ProductBasicInfo({ formData, productId, categories, availableSubcategories, handleInputChange, isEditMode, setFormData }) {
  return (
    <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <Package className="w-5 h-5 mr-2 text-blue-600" />
        <h2 className="text-lg font-medium">Basic Information</h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="block mb-1 text-sm font-medium text-gray-700">
              Product Name*
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="productId" className="block mb-1 text-sm font-medium text-gray-700">
              Product ID
            </label>
            <input
              type="text"
              id="productId"
              name="productId"
              value={productId}
              readOnly
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-gray-50 focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">Auto-generated unique product identifier</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 mt-4 sm:grid-cols-2">
  <div className="flex items-center">
    <input
      type="checkbox"
      id="isFlashSale"
      name="isFlashSale"
      checked={formData.isFlashSale}
      onChange={(e) => {
        setFormData(prev => ({
          ...prev,
          isFlashSale: e.target.checked
        }))
      }}
      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
    />
    <label htmlFor="isFlashSale" className="ml-2 text-sm font-medium text-gray-700">
      Flash Sale Product
    </label>
  </div>

  <div className="flex items-center">
    <input
      type="checkbox"
      id="isBoth"
      name="isBoth"
      checked={formData.isBoth}
      onChange={(e) => {
        setFormData(prev => ({
          ...prev,
          isBoth: e.target.checked
        }))
      }}
      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
    />
    <label htmlFor="isBoth" className="ml-2 text-sm font-medium text-gray-700">
      Show in Both (Male + Female)
    </label>
  </div>
</div>

        <div className="grid grid-cols-1 gap-4 mt-4 sm:grid-cols-2">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="makeThisProductPrivate"
              name="makeThisProductPrivate"
              checked={formData.makeThisProductPrivate}
              onChange={(e) => {
                setFormData(prev => ({
                  ...prev,
                  makeThisProductPrivate: e.target.checked
                }))
              }}
              className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
            />
            <label htmlFor="makeThisProductPrivate" className="ml-2 text-sm font-medium text-gray-700">
              Make This Product Private
            </label>
            <span className="ml-2 text-xs text-red-500">(Hidden from public website)</span>
          </div>
        </div>


        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="block mb-1 text-sm font-medium text-gray-700">
              Category*
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.data.title.toLowerCase()}>
                  {category.data.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="subcategory" className="block mb-1 text-sm font-medium text-gray-700">
              Subcategory*
            </label>
            <select
              id="subcategory"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleInputChange}
              required
              disabled={!formData.category || availableSubcategories.length === 0}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">
                {!formData.category
                  ? "Select Category First"
                  : availableSubcategories.length === 0
                    ? "No Subcategories Available"
                    : "Select Subcategory"}
              </option>
              {availableSubcategories.map((subcategory, index) => {
                const subcategoryValue =
                  typeof subcategory === "string"
                    ? subcategory.toLowerCase()
                    : subcategory.title?.toLowerCase() || subcategory.toLowerCase()
                const subcategoryLabel =
                  typeof subcategory === "string" ? subcategory : subcategory.title || subcategory

                return (
                  <option key={index} value={subcategoryValue}>
                    {subcategoryLabel}
                  </option>
                )
              })}
            </select>
            {isEditMode && (
              <div className="mt-1 text-xs text-gray-400">
                Debug: Current subcategory: "{formData.subcategory}" | Available: {availableSubcategories.length}{" "}
                subcategories
              </div>
            )}
            {!formData.category && <p className="mt-1 text-xs text-gray-500">Please select a category first</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sku" className="block mb-1 text-sm font-medium text-gray-700">
              SKU*
            </label>
            <input
              type="text"
              id="sku"
              name="sku"
              value={formData.sku}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="brand" className="block mb-1 text-sm font-medium text-gray-700">
              Brand*
            </label>
            <input
              type="text"
              id="brand"
              name="brand"
              value={formData.brand}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="currentPrice" className="block mb-1 text-sm font-medium text-gray-700">
              Current Price ($)*
            </label>
            <input
              type="number"
              id="currentPrice"
              name="currentPrice"
              value={formData.currentPrice}
              onChange={handleInputChange}
              min="0"
              step="0.01"
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="originalPrice" className="block mb-1 text-sm font-medium text-gray-700">
              Original Price ($)
            </label>
            <input
              type="number"
              id="originalPrice"
              name="originalPrice"
              value={formData.originalPrice}
              onChange={handleInputChange}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="discount" className="block mb-1 text-sm font-medium text-gray-700">
              Discount (%)
            </label>
            <input
              type="number"
              id="discount"
              name="discount"
              value={formData.discount || ""}
              onChange={handleInputChange}
              min="0"
              max="100"
              step="0.01"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Auto-calculates when Original/Current price changes, or enter manually (0-100%)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-1">
          <div>
            <label htmlFor="stock" className="block mb-1 text-sm font-medium text-gray-700">
              Stock*
            </label>
            <input
              type="number"
              id="stock"
              name="stock"
              value={formData.stock}
              onChange={handleInputChange}
              min="0"
              required
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductBasicInfo
