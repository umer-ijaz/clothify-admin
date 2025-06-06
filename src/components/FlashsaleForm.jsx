"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { addFlashProduct, updateFlashProduct, getFlashProduct } from "../firebase/flashproductService"
import { getCategories } from "../firebase/categoryService"
import { Package, Save, X, ArrowLeft } from "lucide-react"
import generateProductId from "../utils/generateCustomIdForProductsAndFlashProducts"
import FlashsaleBasicInfo from "./flashsaleForm/FlashsaleBasicInfo"
import FlashsaleImages from "./flashsaleForm/FlashsaleImages"
import FlashsaleVariants from "./flashsaleForm/FlashsaleVariants"
import FlashsaleDetails from "./flashsaleForm/FlashsaleDetails"
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { v4 as uuidv4 } from "uuid"

function FlashsaleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [loading, setLoading] = useState(isEditMode)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [categories, setCategories] = useState([])
  const [productId, setProductId] = useState("")
  const [availableSubcategories, setAvailableSubcategories] = useState([])
  const [initialLoadComplete, setInitialLoadComplete] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    subcategory: "",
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

  // Effect to load categories and product data
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await getCategories()
        setCategories(categoriesData)
        return categoriesData
      } catch (error) {
        console.error("Error fetching categories:", error)
        setError("Failed to load categories.")
        return []
      }
    }

    const fetchProduct = async (categoriesData) => {
      try {
        setLoading(true)
        const product = await getFlashProduct(id)

        if (product.productId) {
          setProductId(product.productId)
        } else {
          setProductId(product.id)
        }

        setFormData({
          name: product.name || "",
          category: product.category || "",
          subcategory: product.subcategory || "",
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

        // If product has a category, immediately set the subcategories
        if (product.category && categoriesData.length > 0) {
          const selectedCategory = categoriesData.find(
            (cat) => cat.data.title.toLowerCase() === product.category.toLowerCase(),
          )
          if (selectedCategory?.data.subcategories) {
            setAvailableSubcategories(selectedCategory.data.subcategories)
          }
        }

        if (product.image) setMainImagePreview(product.image)
        if (product.images) setAdditionalImagePreviews(product.images)

        setInitialLoadComplete(true)
      } catch (error) {
        console.error("Error fetching product:", error)
        setError("Failed to load product data")
      } finally {
        setLoading(false)
      }
    }

    const initializeData = async () => {
      const categoriesData = await fetchCategories()

      if (isEditMode) {
        await fetchProduct(categoriesData)
      } else {
        setLoading(false)
        setInitialLoadComplete(true)
      }
    }

    initializeData()
  }, [id, isEditMode])

  // Separate useEffect for handling category changes after initial load
  useEffect(() => {
    if (!initialLoadComplete || categories.length === 0) return

    if (formData.category) {
      const selectedCategory = categories.find(
        (cat) => cat.data.title.toLowerCase() === formData.category.toLowerCase(),
      )
      if (selectedCategory?.data.subcategories) {
        setAvailableSubcategories(selectedCategory.data.subcategories)
      } else {
        setAvailableSubcategories([])
      }

      if (initialLoadComplete) {
        const currentSubcategoryExists = selectedCategory?.data.subcategories?.some(
          (sub) =>
            (typeof sub === "string" ? sub.toLowerCase() : sub.title.toLowerCase()) ===
            formData.subcategory.toLowerCase(),
        )

        if (!currentSubcategoryExists && formData.subcategory) {
          setFormData((prev) => ({ ...prev, subcategory: "" }))
        }
      }
    } else {
      setAvailableSubcategories([])
      if (initialLoadComplete) {
        setFormData((prev) => ({ ...prev, subcategory: "" }))
      }
    }
  }, [formData.category, categories, initialLoadComplete])

  useEffect(() => {
    if (!isEditMode && formData.name) {
      // FlashsaleForm should ALWAYS use "sale" type (sale- prefix)
      const newProductId = generateProductId(formData.name, "sale")
      setProductId(newProductId)
    }
  }, [formData.name, isEditMode])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    const numericFields = ["currentPrice", "originalPrice", "stock"]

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
    setAdditionalImages(files) // Store actual File objects, not preview URLs
    
    // Create preview URLs for display only (don't store these in database)
    const previewUrls = files.map(file => URL.createObjectURL(file))
    setAdditionalImagePreviews(previewUrls)
  }

  const removeAdditionalImage = (index) => {
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index))
    setAdditionalImagePreviews((prev) => prev.filter((_, i) => i !== index))
  }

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
      if (!formData.colors.some((c) => c.name.toLowerCase() === newColorName.toLowerCase())) {
        setFormData((prev) => ({ ...prev, colors: [...prev.colors, newColor] }))
        setNewColorName("")
        setNewColorHex("#000000")
      } else {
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

  const uploadImageToFirebase = async (file) => {
    const storage = getStorage()
    const fileExtension = file.name.split('.').pop()
    const fileName = `${uuidv4()}.${fileExtension}`
    const storageRef = ref(storage, `products/${fileName}`)
    
    await uploadBytes(storageRef, file)
    const downloadURL = await getDownloadURL(storageRef)
    return downloadURL
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      // Upload main image
      let mainImageUrl = ""
      if (mainImage) {
        mainImageUrl = await uploadImageToFirebase(mainImage)
      }

      // Upload ALL additional images to Firebase Storage
      let additionalImageUrls = []
      if (additionalImages.length > 0) {
        const uploadPromises = additionalImages.map(file => uploadImageToFirebase(file))
        additionalImageUrls = await Promise.all(uploadPromises)
      }

      // Calculate discount
      const discountAmount = formData.originalPrice && formData.currentPrice 
        ? ((formData.originalPrice - formData.currentPrice) / formData.originalPrice) * 100 
        : 0

      const productData = {
        ...formData,
        productId,
        image: mainImageUrl,
        images: additionalImageUrls, // Only Firebase URLs, no blob URLs
        discount: Math.round(discountAmount),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        rating: 0,
        reviewsCount: 0,
        reviews: [],
      }

      if (isEditMode) {
        await updateFlashProduct(id, productData)
      } else {
        await addFlashProduct(productData)
      }

      navigate("/flashsale")

    } catch (err) {
      console.error("Error saving product:", err)
      setError("Failed to save product. Please try again.")
    } finally {
      setLoading(false)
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
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate("/flashsale")}
          className="p-2 mr-4 transition-colors rounded-full hover:bg-gray-100"
          aria-label="Back to flash sale products"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="flex items-center text-2xl font-bold">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          {isEditMode ? "Edit Flash Sale Product" : "Add New Flash Sale Product"}
        </h1>
      </div>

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

      <form onSubmit={handleSubmit}>
        <FlashsaleBasicInfo
          formData={formData}
          productId={productId}
          categories={categories}
          availableSubcategories={availableSubcategories}
          handleInputChange={handleInputChange}
          isEditMode={isEditMode}
        />

        <FlashsaleImages
          mainImage={mainImage}
          mainImagePreview={mainImagePreview}
          additionalImages={additionalImages}
          additionalImagePreviews={additionalImagePreviews}
          handleMainImageChange={handleMainImageChange}
          handleAdditionalImagesChange={handleAdditionalImagesChange}
          removeAdditionalImage={removeAdditionalImage}
        />

        <FlashsaleVariants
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

        <FlashsaleDetails
          formData={formData}
          handleInputChange={handleInputChange}
          newFeature={newFeature}
          setNewFeature={setNewFeature}
          addFeature={addFeature}
          removeFeature={removeFeature}
        />

        <div className="flex justify-end mt-6 space-x-3">
          <button
            type="button"
            onClick={() => navigate("/flashsale")}
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || loading}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 mr-2" />
            {submitting ? "Saving..." : isEditMode ? "Update Flash Sale Product" : "Add Flash Sale Product"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default FlashsaleForm
