import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { addProduct, getProduct, updateProduct } from "../firebase/productService"
import { getCategories } from "../firebase/categoryService"
import { Package, Save, X, ArrowLeft } from "lucide-react"
import generateProductId from "../utils/generateCustomIdForProductsAndFlashProducts"
import ProductBasicInfo from "../components/productForm/ProductBasicInfo"
import ProductImages from "../components/productForm/ProductImages"
import ProductVariants from "../components/productForm/ProductVariants"
import ProductDetails from "../components/productForm/ProductDetails"
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { v4 as uuidv4 } from "uuid"


function ProductForm() {
  console.log("📦 REGULAR PRODUCT FORM LOADED 📦")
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
  description: "",
  material: "",
  features: [],
  variants: [],
  hasVariations: false,
  simpleColors: [],
  simpleSizes: [],
  simpleOutOfStockSizes: [],
  isFlashSale: false, // ✅ New field
  isBoth: false,      // ✅ New field
  makeThisProductPrivate: false, // ✅ New field for private products
})


  const [mainImage, setMainImage] = useState(null)
  const [mainImagePreview, setMainImagePreview] = useState("")
  const [additionalImages, setAdditionalImages] = useState([])
  const [additionalImagePreviews, setAdditionalImagePreviews] = useState([])
  const [newFeature, setNewFeature] = useState("")

  // Effect to update subcategories when category changes
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await getCategories()
        setCategories(categoriesData)
        return categoriesData
      } catch (err) {
        console.error("Error fetching categories:", err)
        setError("Failed to load categories.")
        return []
      }
    }

    const fetchProduct = async (categoriesData) => {
      try {
        setLoading(true)
        const product = await getProduct(id)
        if (product.productId) {
          setProductId(product.productId)
        } else {
          setProductId(product.id)
        }

        // Convert old format to new format if needed
        let variants = []
        if (product.variants && Array.isArray(product.variants)) {
          variants = product.variants
        } else if (product.colors && Array.isArray(product.colors)) {
          // Convert old format
          variants = product.colors.map((color) => ({
            color: color,
            sizes: product.sizes || [],
            outOfStockSizes: product.outOfStockSizes || [],
            mainImage: null,
            mainImageFile: null,
            subImages: [],
            subImageFiles: [],
          }))
        }

        setFormData({
          id: product.id || "",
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
          description: product.description || "",
          material: product.material || "",
          features: product.features || [],
          variants: variants,
          hasVariations: product.hasVariations || false,
          simpleColors: product.simpleColors || [],
          simpleSizes: product.simpleSizes || [],
          simpleOutOfStockSizes: product.simpleOutOfStockSizes || [],
          isFlashSale: product.isFlashSale || false,
          isBoth: product.isBoth || false,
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
        if (product.images && product.images.length > 0) setAdditionalImagePreviews(product.images)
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
      const newProductId = generateProductId(formData.name, "simple")
      setProductId(newProductId)
    }
  }, [formData.name, isEditMode])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    const numericFields = ["currentPrice", "originalPrice", "discount", "stock"]
    
    if (numericFields.includes(name)) {
      const numericValue = value === "" ? "" : Number(value)
      
      setFormData((prev) => {
        const updated = {
          ...prev,
          [name]: numericValue,
        }
        
        // Calculate prices based on which field was changed
        if (name === "originalPrice" || name === "currentPrice") {
          // If original or current price changed, calculate discount as percentage
          if (updated.originalPrice && updated.currentPrice && updated.originalPrice > updated.currentPrice) {
            updated.discount = Number((((updated.originalPrice - updated.currentPrice) / updated.originalPrice) * 100).toFixed(2))
          } else {
            updated.discount = 0
          }
        } else if (name === "discount") {
          // If discount changed, calculate current price from original price
          if (updated.originalPrice && numericValue >= 0 && numericValue <= 100) {
            updated.currentPrice = Number((updated.originalPrice * (1 - numericValue / 100)).toFixed(2))
            // Ensure current price doesn't go below 0
            if (updated.currentPrice < 0) {
              updated.currentPrice = 0
              updated.discount = 100
            }
          }
        }
        
        return updated
      })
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
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index))
    setAdditionalImagePreviews((prev) => prev.filter((_, i) => i !== index))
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
    const fileExtension = file.name.split(".").pop()
    const fileName = `${uuidv4()}.${fileExtension}`
    const storageRef = ref(storage, `products/${fileName}`)

    await uploadBytes(storageRef, file)
    const downloadURL = await getDownloadURL(storageRef)
    return downloadURL
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      // Upload main image if it's a File object
      let mainImageUrl = mainImagePreview
      if (mainImage instanceof File) {
        mainImageUrl = await uploadImageToFirebase(mainImage)
      }

      // Upload additional images if they are File objects
      let additionalImageUrls = []
      const fileObjects = additionalImages.filter((img) => img instanceof File)
      const existingUrls = additionalImagePreviews.filter((url) => typeof url === "string" && !url.startsWith("blob:"))

      if (fileObjects.length > 0) {
        const uploadPromises = fileObjects.map((file) => uploadImageToFirebase(file))
        const uploadedUrls = await Promise.all(uploadPromises)
        additionalImageUrls = [...existingUrls, ...uploadedUrls]
      } else {
        additionalImageUrls = existingUrls
      }

      // Process variants - upload images for each variant
      const processedVariants = await Promise.all(
        formData.variants.map(async (variant) => {
          let mainImageUrl = variant.mainImage
          if (variant.mainImageFile) {
            mainImageUrl = await uploadImageToFirebase(variant.mainImageFile)
          }

          let subImageUrls = []
if (Array.isArray(variant.subImageFiles) && variant.subImageFiles.length > 0) {
  const uploadPromises = variant.subImageFiles.map((file) => uploadImageToFirebase(file))
  subImageUrls = await Promise.all(uploadPromises)
} else {
  subImageUrls = variant.subImages?.filter((url) => typeof url === "string" && !url.startsWith("blob:")) || []
}


          return {
            color: variant.color,
            sizes: variant.sizes,
            outOfStockSizes: variant.outOfStockSizes,
            mainImage: mainImageUrl,
            subImages: subImageUrls,
          }
        }),
      )

      // Clean data - remove undefined values and ensure required fields
      const cleanProductData = (data) => {
        const cleaned = {}
        Object.keys(data).forEach(key => {
          if (data[key] !== undefined) {
            cleaned[key] = data[key]
          }
        })
        
        // Ensure required fields have defaults
        cleaned.hasVariations = cleaned.hasVariations ?? false
        cleaned.simpleColors = cleaned.simpleColors ?? []
        cleaned.simpleSizes = cleaned.simpleSizes ?? []
        cleaned.simpleOutOfStockSizes = cleaned.simpleOutOfStockSizes ?? []
        cleaned.rating = cleaned.rating ?? 0
        cleaned.reviewsCount = cleaned.reviewsCount ?? 0
        cleaned.reviews = cleaned.reviews ?? []
        cleaned.discount = cleaned.discount ?? 0
        
        return cleaned
      }

      const productData = cleanProductData({
        ...formData,
        discount: formData.discount || 0, // Use form discount instead of calculating
        productId: productId,
        rating: formData.rating || 0,
        reviewsCount: formData.reviewsCount || 0,
        reviews: [],
        image: mainImageUrl,
        images: additionalImageUrls,
        variants: processedVariants,
        hasVariations: formData.hasVariations || false,
        simpleColors: formData.simpleColors || [],
        simpleSizes: formData.simpleSizes || [],
        simpleOutOfStockSizes: formData.simpleOutOfStockSizes || [],
        makeThisProductPrivate: formData.makeThisProductPrivate || false,
      })

      console.log("Final productData being sent:", productData)
      console.log("hasVariations value:", productData.hasVariations)

      if (isEditMode) {
        await updateProduct(id, productData)
      } else {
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
          onClick={() => navigate("/products")}
          className="p-2 mr-4 transition-colors rounded-full hover:bg-gray-100"
          aria-label="Back to products"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="flex items-center text-2xl font-bold">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          {isEditMode ? "Edit Product" : "Add New Product"}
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
        <ProductBasicInfo
          formData={formData}
          productId={productId}
          categories={categories}
          availableSubcategories={availableSubcategories}
          handleInputChange={handleInputChange}
          isEditMode={isEditMode}
          setFormData={setFormData}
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

        <ProductVariants formData={formData} setFormData={setFormData} />

        <ProductDetails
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
            onClick={() => navigate("/products")}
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
            {submitting ? "Saving..." : isEditMode ? "Update Product" : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProductForm
