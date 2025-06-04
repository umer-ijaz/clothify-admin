import React from "react"
import { Tag, X } from "lucide-react"

function FlashsaleVariants({
  formData,
  newSize,
  setNewSize,
  addSize,
  removeSize,
  newOutOfStockSize,
  setNewOutOfStockSize,
  addOutOfStockSize,
  removeOutOfStockSize,
  newColorName,
  setNewColorName,
  newColorHex,
  setNewColorHex,
  addColor,
  removeColor,
}) {
  return (
    <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <Tag className="w-5 h-5 mr-2 text-blue-600" />
        <h2 className="text-lg font-medium">Variants</h2>
      </div>

      <div className="space-y-6">
        {/* Sizes */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">Sizes</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-grow max-w-xs">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  placeholder="Add size (e.g. S, M, L)"
                  className="flex-grow min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addSize}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {formData.sizes.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.sizes.map((size, index) => (
                <div key={index} className="inline-flex items-center px-3 py-1 text-sm font-medium text-blue-700 rounded-full bg-blue-50">
                  {size}
                  <button
                    type="button"
                    onClick={() => removeSize(size)}
                    className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-600 focus:outline-none focus:bg-blue-500 focus:text-white"
                  >
                    <span className="sr-only">Remove {size}</span>
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Out of Stock Sizes */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">Out of Stock Sizes</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-grow max-w-xs">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={newOutOfStockSize}
                  onChange={(e) => setNewOutOfStockSize(e.target.value)}
                  placeholder="Add out of stock size"
                  className="flex-grow min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addOutOfStockSize}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {formData.outOfStockSizes.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.outOfStockSizes.map((size, index) => (
                <div key={index} className="inline-flex items-center px-3 py-1 text-sm font-medium text-red-700 rounded-full bg-red-50">
                  {size}
                  <button
                    type="button"
                    onClick={() => removeOutOfStockSize(size)}
                    className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-red-400 hover:bg-red-200 hover:text-red-600 focus:outline-none focus:bg-red-500 focus:text-white"
                  >
                    <span className="sr-only">Remove {size}</span>
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Colors */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700">Colors</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-grow max-w-md">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="Color name (e.g. Red)"
                  className="flex-grow min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <div className="relative flex items-center px-2 bg-white border-t border-b border-gray-300">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-8 h-8 p-0 bg-transparent border-0 cursor-pointer"
                    aria-label="Select color"
                  />
                  <span className="hidden ml-1 text-xs text-gray-500 sm:inline">{newColorHex}</span>
                </div>
                <button
                  type="button"
                  onClick={addColor}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {formData.colors.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.colors.map((color, index) => (
                <div key={index} className="inline-flex items-center px-3 py-1 text-sm font-medium text-gray-800 bg-gray-100 rounded-full">
                  <span
                    className="mr-1.5 h-4 w-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: color.hex }}
                  ></span>
                  {color.name}
                  <button
                    type="button"
                    onClick={() => removeColor(index)}
                    className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 focus:outline-none focus:bg-gray-500 focus:text-white"
                  >
                    <span className="sr-only">Remove {color.name}</span>
                    <X className="w-3 h-3" />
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

export default FlashsaleVariants