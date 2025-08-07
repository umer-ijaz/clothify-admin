import { useState } from "react"
import { Tag, X, Plus, ImageIcon, Trash2, Edit2 } from "lucide-react"

function FlashsaleVariants({ formData, setFormData }) {
  const [newColorName, setNewColorName] = useState("")
  const [newColorHex, setNewColorHex] = useState("#000000")
  const [editingVariant, setEditingVariant] = useState(null)
  // Change to objects to track per-variant sizes
  const [newSizes, setNewSizes] = useState({})
  const [newOutOfStockSizes, setNewOutOfStockSizes] = useState({})

  // Standard EU shoe sizes for dropdown
  const standardShoeSizes = [
    "35", "35.5", "36", "36.5", "37", "37.5", "38", "38.5", 
    "39", "39.5", "40", "40.5", "41", "41.5", "42", "42.5", 
    "43", "43.5", "44", "44.5", "45", "45.5", "46", "47", "48"
  ]

  // Standard clothing sizes for dropdown
  const standardClothingSizes = [
    "XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL"
  ]

  // Check if current category is shoes
  const isShoesCategory = formData.category?.toLowerCase() === "shoes" || formData.category?.toLowerCase() === "schuhe"
  
  // Check if current category is clothing (add more clothing categories as needed)
  const isClothingCategory = [
    "clothing","Men", "Women",  "kleidung", "shirts", "hemden", "t-shirts", "pants", "hosen", 
    "dresses", "kleider", "jackets", "jacken", "sweaters", "pullover",
    "hoodies", "kapuzenpullover", "tops", "oberteile", "jeans", "skirts", "röcke", 
    "blouses", "blusen", "coats", "mäntel", "blazers", "sakko", "cardigans", 
    "strickjacken", "knitwear", "strickwaren", "sportswear", "sportbekleidung",
    "underwear", "unterwäsche", "swimwear", "bademode", "formal", "formell",
    "casual", "freizeitkleidung", "business", "geschäftskleidung"
  ].includes(formData.category?.toLowerCase())

  // Get appropriate size options based on category
  const getSizeOptions = () => {
    if (isShoesCategory) return standardShoeSizes
    if (isClothingCategory) return standardClothingSizes
    return [] // Return empty array for text input
  }

  const addColorVariant = () => {
    if (!newColorName.trim()) return

    const newVariant = {
      color: { name: newColorName, hex: newColorHex },
      sizes: [],
      outOfStockSizes: [],
      mainImage: null,
      mainImageFile: null,
      subImages: [],
      subImageFiles: [],
    }

    setFormData((prev) => ({
      ...prev,
      variants: [...(prev.variants || []), newVariant],
    }))

    setNewColorName("")
    setNewColorHex("#000000")
  }

  const removeColorVariant = (index) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }))
    if (editingVariant === index) {
      setEditingVariant(null)
    }
  }

  const updateVariant = (variantIndex, updates) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.map((variant, index) =>
        index === variantIndex ? { ...variant, ...updates } : variant,
      ),
    }))
  }

  const addSizeToVariant = (variantIndex) => {
    const currentNewSize = newSizes[variantIndex] || ""
    if (!currentNewSize.trim()) return

    const variant = formData.variants[variantIndex]
    if (variant.sizes.includes(currentNewSize)) return

    updateVariant(variantIndex, {
      sizes: [...variant.sizes, currentNewSize],
    })
    
    // Clear the size for this specific variant
    setNewSizes(prev => ({ ...prev, [variantIndex]: "" }))
  }

  const removeSizeFromVariant = (variantIndex, sizeToRemove) => {
    const variant = formData.variants[variantIndex]
    updateVariant(variantIndex, {
      sizes: variant.sizes.filter((size) => size !== sizeToRemove),
    })
  }

  const addOutOfStockSizeToVariant = (variantIndex) => {
    const currentNewOutOfStockSize = newOutOfStockSizes[variantIndex] || ""
    if (!currentNewOutOfStockSize.trim()) return

    const variant = formData.variants[variantIndex]
    if (variant.outOfStockSizes.includes(currentNewOutOfStockSize)) return

    updateVariant(variantIndex, {
      outOfStockSizes: [...variant.outOfStockSizes, currentNewOutOfStockSize],
    })
    
    // Clear the out of stock size for this specific variant
    setNewOutOfStockSizes(prev => ({ ...prev, [variantIndex]: "" }))
  }

  const removeOutOfStockSizeFromVariant = (variantIndex, sizeToRemove) => {
    const variant = formData.variants[variantIndex]
    updateVariant(variantIndex, {
      outOfStockSizes: variant.outOfStockSizes.filter((size) => size !== sizeToRemove),
    })
  }

  const handleMainImageChange = (variantIndex, e) => {
    const file = e.target.files?.[0]
    if (file) {
      updateVariant(variantIndex, {
        mainImageFile: file,
        mainImage: URL.createObjectURL(file),
      })
    }
  }

  const handleSubImagesChange = (variantIndex, e) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      const variant = formData.variants[variantIndex]
      const newSubImageFiles = [...(variant.subImageFiles || []), ...files]
      const newSubImages = [...(variant.subImages || []), ...files.map((file) => URL.createObjectURL(file))]

      updateVariant(variantIndex, {
        subImageFiles: newSubImageFiles,
        subImages: newSubImages,
      })
    }
  }

  const removeSubImage = (variantIndex, imageIndex) => {
    const variant = formData.variants[variantIndex]
    updateVariant(variantIndex, {
      subImages: (variant.subImages || []).filter((_, i) => i !== imageIndex),
      subImageFiles: (variant.subImageFiles || []).filter((_, i) => i !== imageIndex),
    })
  }

  const updateColorInfo = (variantIndex, name, hex) => {
    updateVariant(variantIndex, {
      color: { name, hex },
    })
  }

  return (
    <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <Tag className="w-5 h-5 mr-2 text-yellow-500" />
        <h2 className="text-lg font-medium">Flash Sale Color Variants</h2>
      </div>

      {/* Add New Color */}
      <div className="p-4 mb-6 border border-yellow-200 rounded-lg bg-yellow-50">
        <h3 className="mb-3 text-sm font-medium text-gray-700">Add New Color</h3>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-grow max-w-md">
            <div className="flex rounded-md shadow-sm">
              <input
                type="text"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                placeholder="Color name (e.g. Red)"
                className="flex-grow min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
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
                onClick={addColorVariant}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-yellow-600 border border-l-0 border-yellow-600 rounded-r-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Color
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Color Variants List */}
      <div className="space-y-6">
        {formData.variants?.map((variant, variantIndex) => (
          <div key={variantIndex} className="p-4 border border-yellow-200 rounded-lg bg-yellow-50/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <span
                  className="w-6 h-6 mr-2 border border-gray-300 rounded-full"
                  style={{ backgroundColor: variant.color.hex }}
                ></span>
                <h3 className="text-lg font-medium">{variant.color.name}</h3>
                <span className="px-2 py-1 ml-2 text-xs font-medium text-yellow-700 bg-yellow-100 rounded-full">
                  Flash Sale
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingVariant(editingVariant === variantIndex ? null : variantIndex)}
                  className="p-2 text-gray-500 rounded-md hover:text-gray-700 hover:bg-gray-100"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeColorVariant(variantIndex)}
                  className="p-2 text-red-500 rounded-md hover:text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Edit Color Info */}
            {editingVariant === variantIndex && (
              <div className="p-3 mb-4 bg-white border border-yellow-200 rounded-md">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={variant.color.name}
                    onChange={(e) => updateColorInfo(variantIndex, e.target.value, variant.color.hex)}
                    className="flex-grow px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                  <input
                    type="color"
                    value={variant.color.hex}
                    onChange={(e) => updateColorInfo(variantIndex, variant.color.name, e.target.value)}
                    className="w-10 h-10 border border-gray-300 rounded-md cursor-pointer"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Sizes Section */}
              <div>
                <h4 className="mb-2 text-sm font-medium text-gray-700">Available Sizes</h4>
                <div className="flex items-center mb-2 space-x-2">
                  {(isShoesCategory || isClothingCategory) ? (
                    // Dropdown for shoes and clothing
                    <select
                      value={newSizes[variantIndex] || ""}
                      onChange={(e) => setNewSizes(prev => ({ ...prev, [variantIndex]: e.target.value }))}
                      className="flex-grow px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">
                        {isShoesCategory ? "Select shoe size" : "Select clothing size"}
                      </option>
                      {getSizeOptions().map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  ) : (
                    // Text input for other categories
                    <input
                      type="text"
                      value={newSizes[variantIndex] || ""}
                      onChange={(e) => setNewSizes(prev => ({ ...prev, [variantIndex]: e.target.value }))}
                      placeholder="Add size (e.g. Small, Medium, Large)"
                      className="flex-grow px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => addSizeToVariant(variantIndex)}
                    className="px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {variant.sizes.map((size, sizeIndex) => (
                    <div
                      key={sizeIndex}
                      className="inline-flex items-center px-3 py-1 text-sm font-medium text-green-700 rounded-full bg-green-50"
                    >
                      {size}
                      <button
                        type="button"
                        onClick={() => removeSizeFromVariant(variantIndex, size)}
                        className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-green-400 hover:bg-green-200 hover:text-green-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <h4 className="mb-2 text-sm font-medium text-gray-700">Out of Stock Sizes</h4>
                <div className="flex items-center mb-2 space-x-2">
                  {(isShoesCategory || isClothingCategory) ? (
                    // Dropdown for shoes and clothing
                    <select
                      value={newOutOfStockSizes[variantIndex] || ""}
                      onChange={(e) => setNewOutOfStockSizes(prev => ({ ...prev, [variantIndex]: e.target.value }))}
                      className="flex-grow px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">
                        {isShoesCategory ? "Select out of stock shoe size" : "Select out of stock clothing size"}
                      </option>
                      {getSizeOptions().map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  ) : (
                    // Text input for other categories
                    <input
                      type="text"
                      value={newOutOfStockSizes[variantIndex] || ""}
                      onChange={(e) => setNewOutOfStockSizes(prev => ({ ...prev, [variantIndex]: e.target.value }))}
                      placeholder="Add out of stock size"
                      className="flex-grow px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => addOutOfStockSizeToVariant(variantIndex)}
                    className="px-3 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {variant.outOfStockSizes.map((size, sizeIndex) => (
                    <div
                      key={sizeIndex}
                      className="inline-flex items-center px-3 py-1 text-sm font-medium text-red-700 rounded-full bg-red-50"
                    >
                      {size}
                      <button
                        type="button"
                        onClick={() => removeOutOfStockSizeFromVariant(variantIndex, size)}
                        className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-red-400 hover:bg-red-200 hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Images Section */}
              <div>
                <h4 className="mb-2 text-sm font-medium text-gray-700">Main Image</h4>
                <div className="mb-4">
                  <input
                    type="file"
                    id={`mainImage-${variantIndex}`}
                    accept="image/*"
                    onChange={(e) => handleMainImageChange(variantIndex, e)}
                    className="hidden"
                  />
                  <label
                    htmlFor={`mainImage-${variantIndex}`}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm cursor-pointer hover:bg-gray-50"
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Choose Main Image
                  </label>
                  {variant.mainImage && (
                    <div className="mt-2">
                      <img
                        src={variant.mainImage || "/placeholder.svg"}
                        alt={`${variant.color.name} main`}
                        className="object-cover w-20 h-20 border border-gray-200 rounded-md"
                      />
                    </div>
                  )}
                </div>

                <h4 className="mb-2 text-sm font-medium text-gray-700">Additional Images</h4>
                <div className="mb-2">
                  <input
                    type="file"
                    id={`subImages-${variantIndex}`}
                    accept="image/*"
                    multiple
                    onChange={(e) => handleSubImagesChange(variantIndex, e)}
                    className="hidden"
                  />
                  <label
                    htmlFor={`subImages-${variantIndex}`}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm cursor-pointer hover:bg-gray-50"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Images
                  </label>
                </div>
                {(variant.subImages && variant.subImages.length > 0) && (
                  <div className="grid grid-cols-3 gap-2">
                    {variant.subImages.map((image, imageIndex) => (
                      <div key={imageIndex} className="relative">
                        <img
                          src={image || "/placeholder.svg"}
                          alt={`${variant.color.name} ${imageIndex + 1}`}
                          className="object-cover w-full h-16 border border-gray-200 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => removeSubImage(variantIndex, imageIndex)}
                          className="absolute p-1 text-white bg-red-500 rounded-full -top-1 -right-1 hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {formData.variants?.length === 0 && (
        <div className="py-8 text-center text-gray-500">
          <Tag className="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p>No color variants added yet. Add your first color variant above.</p>
        </div>
      )}
    </div>
  )
}

export default FlashsaleVariants
