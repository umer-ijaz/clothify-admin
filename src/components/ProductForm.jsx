"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { addProduct, getProduct, updateProduct } from "../firebase/productService"
import { getCategories } from "../firebase/categoryService"
import { Package, Save, X, ArrowLeft } from "lucide-react"
import generateProductId from "../utils/generateCustomIdForProductsAndFlashProducts"
import ProductBasicInfo from "./productForm/ProductBasicInfo" // Import sub-component
import ProductImages from "./productForm/ProductImages" // Import sub-component
import ProductVariants from "./productForm/ProductVariants" // Import sub-component
import ProductDetails from "./productForm/ProductDetails" // Import sub-component

function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [loading, setLoading] = useState(isEditMode)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [categories, setCategories] = useState([])
  const [productId, setProductId] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    currentPrice: "",
    originalPrice: "",
    discount: "", // Keep this, even though calculated on submit, for potential future use or consistency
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

  // --- Effects ---
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await getCategories()
        setCategories(categoriesData)
      } catch (err) {
        console.error("Error fetching categories:", err)
        setError("Failed to load categories.")
      }
    }

    fetchCategories()

    if (isEditMode) {
      const fetchProduct = async () => {
        try {
          setLoading(true)
          const product = await getProduct(id)

          if (product.productId) {
            setProductId(product.productId)
          } else {
            setProductId(product.id) // Fallback for older products
          }

          setFormData({
            name: product.name || "",
            category: product.category || "",
            currentPrice: product.currentPrice || "",
            originalPrice: product.originalPrice || "",
            discount: product.discount || "", // Load existing discount if available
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

          if (product.image) setMainImagePreview(product.image)
          if (product.images && product.images.length > 0) setAdditionalImagePreviews(product.images)

        } catch (error) {
          console.error("Error fetching product:", error)
          setError("Failed to load product data")
        } finally {
          setLoading(false)
        }
      }
      fetchProduct()
    } else {
      setLoading(false) // Not editing, so not loading
    }
  }, [id, isEditMode])

  useEffect(() => {
    if (!isEditMode && formData.name) {
      const type = formData.originalPrice > formData.currentPrice ? "sale" : "simple"
      const newProductId = generateProductId(formData.name, type)
      setProductId(newProductId)
    }
  }, [formData.name, formData.currentPrice, formData.originalPrice, isEditMode])

  // --- Handlers ---
  const handleInputChange = (e) => {
    const { name, value } = e.target
    const numericFields = ["currentPrice", "originalPrice", "stock"] // Removed 'discount' as it's calculated/disabled

    if (numericFields.includes(name)) {
      setFormData((prev) => ({
        ...prev,
        [name]: value === "" ? "" : Number(value),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))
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
      setAdditionalImages((prev) => [...prev, ...files])
      const newPreviews = files.map((file) => URL.createObjectURL(file))
      setAdditionalImagePreviews((prev) => [...prev, ...newPreviews])
    }
  }

  const removeAdditionalImage = (index) => {
    // Need to handle removing both File objects and URL strings correctly
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index)) // Assuming files and previews match order initially
    setAdditionalImagePreviews((prev) => prev.filter((_, i) => i !== index))
    // More robust logic might be needed if files/previews get out of sync
  }

  // --- Array Management Handlers ---
  const addSize = () => {
    if (newSize && !formData.sizes.includes(newSize)) {
      setFormData((prev) => ({ ...prev, sizes: [...prev.sizes, newSize] }))
      setNewSize("")
    }
  }

  const removeSize = (sizeToRemove) => {
    setFormData((prev) => ({ ...prev, sizes: prev.sizes.filter((s) => s !== sizeToRemove) }))
  }

  const addOutOfStockSize = () => {
    if (newOutOfStockSize && !formData.outOfStockSizes.includes(newOutOfStockSize)) {
      setFormData((prev) => ({ ...prev, outOfStockSizes: [...prev.outOfStockSizes, newOutOfStockSize] }))
      setNewOutOfStockSize("")
    }
  }

  const removeOutOfStockSize = (sizeToRemove) => {
    setFormData((prev) => ({ ...prev, outOfStockSizes: prev.outOfStockSizes.filter((s) => s !== sizeToRemove) }))
  }

  const addColor = () => {
    if (newColorName && newColorHex) {
      const newColor = { name: newColorName, hex: newColorHex }
      // Prevent adding duplicate color names
      if (!formData.colors.some(c => c.name.toLowerCase() === newColorName.toLowerCase())) {
        setFormData((prev) => ({ ...prev, colors: [...prev.colors, newColor] }))
        setNewColorName("")
        setNewColorHex("#000000")
      } else {
        // Optionally show an error/warning about duplicate color name
        console.warn("Color name already exists")
      }
    }
  }

  const removeColor = (indexToRemove) => {
    setFormData((prev) => ({ ...prev, colors: prev.colors.filter((_, i) => i !== indexToRemove) }))
  }

  const addFeature = () => {
    if (newFeature && !formData.features.includes(newFeature)) {
      setFormData((prev) => ({ ...prev, features: [...prev.features, newFeature] }))
      setNewFeature("")
    }
  }

  const removeFeature = (featureToRemove) => {
    setFormData((prev) => ({ ...prev, features: prev.features.filter((f) => f !== featureToRemove) }))
  }

  // --- Submit Handler ---
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const calculatedDiscount =
        formData.originalPrice && formData.currentPrice && formData.originalPrice > formData.currentPrice
          ? Number((formData.originalPrice - formData.currentPrice).toFixed(2))
          : 0

      const productData = {
        ...formData,
        discount: calculatedDiscount,
        productId: productId,
        rating: formData.rating || 0, // Ensure defaults
        reviewsCount: formData.reviewsCount || 0,
        reviews: [], // Ensure reviews array exists
        // Handle images - prepare for service function
        image: mainImage || mainImagePreview || null, // Pass File or existing URL
        images: [...additionalImagePreviews.filter(url => typeof url === 'string'), ...additionalImages] // Combine existing URLs and new Files
      }

      console.log("Submitting Product Data:", productData)

      if (isEditMode) {
        await updateProduct(id, productData) // Pass the original ID for lookup
      } else {
        if (!productData.productId) {
          throw new Error("Product ID is missing.") // Should be generated by effect
        }
        await addProduct(productData)
      }

      navigate("/products")
    } catch (error) {
      console.error("Error saving product:", error)
      setError(`Failed to save product: ${error.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  // --- Render ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading product data...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 px-4">
      {/* Header */}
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

      {/* Error Display */}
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

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <ProductBasicInfo
          formData={formData}
          productId={productId}
          categories={categories}
          handleInputChange={handleInputChange}
          isEditMode={isEditMode}
        />

        <ProductImages
          mainImage={mainImage}
          mainImagePreview={mainImagePreview}
          additionalImages={additionalImages}
          additionalImagePreviews={additionalImagePreviews}
          handleMainImageChange={handleMainImageChange}
          handleAdditionalImagesChange={handleAdditionalImagesChange}
          removeAdditionalImage={removeAdditionalImage}
        />

        <ProductVariants
          formData={formData}
          newSize={newSize}
          setNewSize={setNewSize}
          addSize={addSize}
          removeSize={removeSize}
          newOutOfStockSize={newOutOfStockSize}
          setNewOutOfStockSize={setNewOutOfStockSize}
          addOutOfStockSize={addOutOfStockSize}
          removeOutOfStockSize={removeOutOfStockSize}
          newColorName={newColorName}
          setNewColorName={setNewColorName}
          newColorHex={newColorHex}
          setNewColorHex={setNewColorHex}
          addColor={addColor}
          removeColor={removeColor}
        />

        <ProductDetails
          formData={formData}
          handleInputChange={handleInputChange}
          newFeature={newFeature}
          setNewFeature={setNewFeature}
          addFeature={addFeature}
          removeFeature={removeFeature}
        />

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 mt-6"> {/* Added mt-6 for spacing */}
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
            disabled={submitting || loading} // Disable if loading initial data too
            className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed" // Added disabled styles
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
