"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { addProduct, getProduct, updateProduct } from "../firebase/productService"
import { getCategories } from "../firebase/categoryService"
import { Package, ImageIcon, Tag, ListPlus, Save, X, ArrowLeft, Plus } from "lucide-react"

function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [loading, setLoading] = useState(isEditMode)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [categories, setCategories] = useState([])

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    currentPrice: "",
    originalPrice: "",
    discount: "",
    stock: "",
    rating: 0,
    reviewsCount: 0,
    brand: "",
    sku: "",
    sizes: [],
    outOfStockSizes: [],
    colors: [],
    description: "",
    material: "",
    features: [],
  })

  const [mainImage, setMainImage] = useState(null)
  const [mainImagePreview, setMainImagePreview] = useState("")
  const [additionalImages, setAdditionalImages] = useState([])
  const [additionalImagePreviews, setAdditionalImagePreviews] = useState([])

  const [newSize, setNewSize] = useState("")
  const [newOutOfStockSize, setNewOutOfStockSize] = useState("")
  const [newFeature, setNewFeature] = useState("")

  const [newColorName, setNewColorName] = useState("")
  const [newColorHex, setNewColorHex] = useState("#000000")

  useEffect(() => {
    const fetchCategories = async () => {
      const categoriesData = await getCategories()
      setCategories(categoriesData)
    }

    fetchCategories()

    if (isEditMode) {
      const fetchProduct = async () => {
        try {
          const product = await getProduct(id)

          // Set form data
          setFormData({
            name: product.name || "",
            category: product.category || "",
            currentPrice: product.currentPrice || "",
            originalPrice: product.originalPrice || "",
            discount: product.discount || "",
            stock: product.stock || "",
            rating: product.rating || 0,
            reviewsCount: product.reviewsCount || 0,
            brand: product.brand || "",
            sku: product.sku || "",
            sizes: product.sizes || [],
            outOfStockSizes: product.outOfStockSizes || [],
            colors: product.colors || [],
            description: product.description || "",
            material: product.material || "",
            features: product.features || [],
          })

          // Set image previews
          if (product.image) {
            setMainImagePreview(product.image)
          }

          if (product.images && product.images.length > 0) {
            setAdditionalImagePreviews(product.images)
          }
        } catch (error) {
          console.error("Error fetching product:", error)
          setError("Failed to load product data")
        } finally {
          setLoading(false)
        }
      }

      fetchProduct()
    }
  }, [id, isEditMode])

  const handleInputChange = (e) => {
    const { name, value } = e.target

    // Handle numeric inputs
    if (["currentPrice", "originalPrice", "discount", "stock"].includes(name)) {
      setFormData({
        ...formData,
        [name]: value === "" ? "" : Number(value),
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleMainImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setMainImage(file)
      setMainImagePreview(URL.createObjectURL(file))
    }
  }

  const handleAdditionalImagesChange = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) {
      setAdditionalImages([...additionalImages, ...files])

      const newPreviews = files.map((file) => URL.createObjectURL(file))
      setAdditionalImagePreviews([...additionalImagePreviews, ...newPreviews])
    }
  }

  const removeAdditionalImage = (index) => {
    const newImages = [...additionalImages]
    const newPreviews = [...additionalImagePreviews]

    newImages.splice(index, 1)
    newPreviews.splice(index, 1)

    setAdditionalImages(newImages)
    setAdditionalImagePreviews(newPreviews)
  }

  const addSize = () => {
    if (newSize && !formData.sizes.includes(newSize)) {
      setFormData({
        ...formData,
        sizes: [...formData.sizes, newSize],
      })
      setNewSize("")
    }
  }

  const removeSize = (size) => {
    setFormData({
      ...formData,
      sizes: formData.sizes.filter((s) => s !== size),
    })
  }

  const addOutOfStockSize = () => {
    if (newOutOfStockSize && !formData.outOfStockSizes.includes(newOutOfStockSize)) {
      setFormData({
        ...formData,
        outOfStockSizes: [...formData.outOfStockSizes, newOutOfStockSize],
      })
      setNewOutOfStockSize("")
    }
  }

  const removeOutOfStockSize = (size) => {
    setFormData({
      ...formData,
      outOfStockSizes: formData.outOfStockSizes.filter((s) => s !== size),
    })
  }

  const addColor = () => {
    if (newColorName && newColorHex) {
      const newColor = {
        name: newColorName,
        hex: newColorHex,
      }

      setFormData({
        ...formData,
        colors: [...formData.colors, newColor],
      })

      setNewColorName("")
      setNewColorHex("#000000")
    }
  }

  const removeColor = (index) => {
    const newColors = [...formData.colors]
    newColors.splice(index, 1)

    setFormData({
      ...formData,
      colors: newColors,
    })
  }

  const addFeature = () => {
    if (newFeature && !formData.features.includes(newFeature)) {
      setFormData({
        ...formData,
        features: [...formData.features, newFeature],
      })
      setNewFeature("")
    }
  }

  const removeFeature = (feature) => {
    setFormData({
      ...formData,
      features: formData.features.filter((f) => f !== feature),
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSubmitting(true)
      setError("")

      // Prepare product data
      const productData = {
        ...formData,
        // Set default values for fields that should not be editable by admin
        rating: formData.rating || 0,
        reviewsCount: formData.reviewsCount || 0,
        reviews: [], // Empty array as reviews are user-generated
      }

      // Add images
      if (mainImage) {
        productData.image = mainImage
      } else if (mainImagePreview) {
        productData.image = mainImagePreview
      }

      if (additionalImages.length > 0 || additionalImagePreviews.length > 0) {
        // Combine existing image URLs and new file uploads
        productData.images = [...additionalImagePreviews.filter((url) => typeof url === "string"), ...additionalImages]
      }

      // Save to Firebase
      if (isEditMode) {
        await updateProduct(id, productData)
      } else {
        await addProduct(productData)
      }

      // Redirect to products list
      navigate("/products")
    } catch (error) {
      console.error("Error saving product:", error)
      setError("Failed to save product: " + error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading product data...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate("/products")}
          className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Back to products"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold flex items-center">
          <Package className="h-6 w-6 mr-2 text-blue-600" />
          {isEditMode ? "Edit Product" : "Add New Product"}
        </h1>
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

      <form onSubmit={handleSubmit}>
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <Package className="h-5 w-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Basic Information</h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name*
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Category*
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.data.title.toLowerCase()}>
                      {category.data.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="currentPrice" className="block text-sm font-medium text-gray-700 mb-1">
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
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="originalPrice" className="block text-sm font-medium text-gray-700 mb-1">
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
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="discount" className="block text-sm font-medium text-gray-700 mb-1">
                  Discount ($)
                </label>
                <input
                  type="number"
                  id="discount"
                  name="discount"
                  value={formData.originalPrice && formData.currentPrice && formData.originalPrice > formData.currentPrice 
                      ? (formData.originalPrice - formData.currentPrice).toFixed(2) 
                      : "0.00"}
                  disabled
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">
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
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">
                  Brand*
                </label>
                <input
                  type="text"
                  id="brand"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="sku" className="block text-sm font-medium text-gray-700 mb-1">
                  SKU*
                </label>
                <input
                  type="text"
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Images */}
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
                  {additionalImages.length > 0 ? `${additionalImages.length} file(s) selected` : "No files chosen"}
                </span>
              </div>

              {additionalImagePreviews.length > 0 && (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {additionalImagePreviews.map((preview, index) => (
                    <div
                      key={index}
                      className="relative w-full aspect-square rounded-md overflow-hidden border border-gray-200"
                    >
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

        {/* Variants */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <Tag className="h-5 w-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Variants</h2>
          </div>

          <div className="space-y-6">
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
                    <div
                      key={index}
                      className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700"
                    >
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
                    <div
                      key={index}
                      className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700"
                    >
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
                    />
                    <div className="relative flex items-center border-t border-b border-gray-300 bg-white px-2">
                      <input
                        type="color"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        className="w-8 h-8 cursor-pointer border-0 p-0 bg-transparent"
                        aria-label="Select color"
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
                    <div
                      key={index}
                      className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800"
                    >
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

        {/* Product Details */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <ListPlus className="h-5 w-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Product Details</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description*
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              ></textarea>
            </div>

            <div>
              <label htmlFor="material" className="block text-sm font-medium text-gray-700 mb-1">
                Material
              </label>
              <input
                type="text"
                id="material"
                name="material"
                value={formData.material}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Features</label>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex-grow max-w-xs">
                  <div className="flex rounded-md shadow-sm">
                    <input
                      type="text"
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      placeholder="Add product feature"
                      className="flex-grow min-w-0 rounded-l-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={addFeature}
                      className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {formData.features.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {formData.features.map((feature, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700"
                    >
                      {feature}
                      <button
                        type="button"
                        onClick={() => removeFeature(feature)}
                        className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-green-400 hover:bg-green-200 hover:text-green-600 focus:outline-none focus:bg-green-500 focus:text-white"
                      >
                        <span className="sr-only">Remove {feature}</span>
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate("/products")}
            disabled={submitting}
            className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save className="h-4 w-4 mr-2" />
            {submitting ? "Saving..." : isEditMode ? "Update Product" : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProductForm
