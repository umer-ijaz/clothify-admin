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
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center mb-4">
        <Tag className="h-5 w-5 mr-2 text-blue-600" />
        <h2 className="text-lg font-medium">Variants</h2>
      </div>

      <div className="space-y-6">
        {/* Sizes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Sizes</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-grow max-w-xs">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  placeholder="Add size (e.g. S, M, L)"
                  className="flex-grow min-w-0 rounded-l-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={addSize}
                  className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {formData.sizes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {formData.sizes.map((size, index) => (
                <div key={index} className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  {size}
                  <button
                    type="button"
                    onClick={() => removeSize(size)}
                    className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-600 focus:outline-none focus:bg-blue-500 focus:text-white"
                  >
                    <span className="sr-only">Remove {size}</span>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Out of Stock Sizes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Out of Stock Sizes</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-grow max-w-xs">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={newOutOfStockSize}
                  onChange={(e) => setNewOutOfStockSize(e.target.value)}
                  placeholder="Add out of stock size"
                  className="flex-grow min-w-0 rounded-l-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addOutOfStockSize}
                  className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {formData.outOfStockSizes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {formData.outOfStockSizes.map((size, index) => (
                <div key={index} className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700">
                  {size}
                  <button
                    type="button"
                    onClick={() => removeOutOfStockSize(size)}
                    className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-red-400 hover:bg-red-200 hover:text-red-600 focus:outline-none focus:bg-red-500 focus:text-white"
                  >
                    <span className="sr-only">Remove {size}</span>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Colors */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Colors</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-grow max-w-md">
              <div className="flex rounded-md shadow-sm">
                <input
                  type="text"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="Color name (e.g. Red)"
                  className="flex-grow min-w-0 rounded-l-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <div className="relative flex items-center border-t border-b border-gray-300 bg-white px-2">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-8 h-8 cursor-pointer border-0 p-0 bg-transparent"
                    aria-label="Select color"
                    required
                  />
                  <span className="ml-1 text-xs text-gray-500 hidden sm:inline">{newColorHex}</span>
                </div>
                <button
                  type="button"
                  onClick={addColor}
                  className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {formData.colors.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {formData.colors.map((color, index) => (
                <div key={index} className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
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
                    <X className="h-3 w-3" />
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