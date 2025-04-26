"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { addProduct, getProduct, updateProduct } from "../firebase/productService"
import { getCategories } from "../firebase/categoryService"
import "../styles/ProductForm.css"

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
    return <div className="loading">Loading product data...</div>
  }

  return (
    <div className="product-form-container">
      <h1>{isEditMode ? "Edit Product" : "Add New Product"}</h1>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-section">
          <h2>Basic Information</h2>

          <div className="form-group">
            <label htmlFor="name">Product Name*</label>
            <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category*</label>
            <select id="category" name="category" value={formData.category} onChange={handleInputChange} required>
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.data.title.toLowerCase()}>
                  {category.data.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="currentPrice">Current Price ($)*</label>
              <input
                type="number"
                id="currentPrice"
                name="currentPrice"
                value={formData.currentPrice}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="originalPrice">Original Price ($)</label>
              <input
                type="number"
                id="originalPrice"
                name="originalPrice"
                value={formData.originalPrice}
                onChange={handleInputChange}
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label htmlFor="discount">Discount ($)</label>
              <input
                type="number"
                id="discount"
                name="discount"
                value={formData.discount}
                onChange={handleInputChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stock">Stock*</label>
              <input
                type="number"
                id="stock"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="brand">Brand*</label>
              <input type="text" id="brand" name="brand" value={formData.brand} onChange={handleInputChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="sku">SKU*</label>
              <input type="text" id="sku" name="sku" value={formData.sku} onChange={handleInputChange} required />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Images</h2>

          <div className="form-group">
            <label htmlFor="mainImage">Main Product Image*</label>
            <input
              type="file"
              id="mainImage"
              accept="image/*"
              onChange={handleMainImageChange}
              className="file-input"
            />
            {mainImagePreview && (
              <div className="image-preview">
                <img src={mainImagePreview || "/placeholder.svg"} alt="Main product" />
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="additionalImages">Additional Images</label>
            <input
              type="file"
              id="additionalImages"
              accept="image/*"
              multiple
              onChange={handleAdditionalImagesChange}
              className="file-input"
            />

            {additionalImagePreviews.length > 0 && (
              <div className="additional-images-preview">
                {additionalImagePreviews.map((preview, index) => (
                  <div key={index} className="additional-image">
                    <img src={preview || "/placeholder.svg"} alt={`Product view ${index + 1}`} />
                    <button type="button" onClick={() => removeAdditionalImage(index)} className="remove-image">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <h2>Variants</h2>

          <div className="form-group">
            <label>Sizes</label>
            <div className="input-with-button">
              <input
                type="text"
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                placeholder="Add size (e.g. S, M, L)"
              />
              <button type="button" onClick={addSize} className="add-button">
                Add
              </button>
            </div>

            {formData.sizes.length > 0 && (
              <div className="tags-container">
                {formData.sizes.map((size, index) => (
                  <div key={index} className="tag">
                    {size}
                    <button type="button" onClick={() => removeSize(size)} className="remove-tag">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Out of Stock Sizes</label>
            <div className="input-with-button">
              <input
                type="text"
                value={newOutOfStockSize}
                onChange={(e) => setNewOutOfStockSize(e.target.value)}
                placeholder="Add out of stock size"
              />
              <button type="button" onClick={addOutOfStockSize} className="add-button">
                Add
              </button>
            </div>

            {formData.outOfStockSizes.length > 0 && (
              <div className="tags-container">
                {formData.outOfStockSizes.map((size, index) => (
                  <div key={index} className="tag out-of-stock">
                    {size}
                    <button type="button" onClick={() => removeOutOfStockSize(size)} className="remove-tag">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Colors</label>
            <div className="color-inputs">
              <input
                type="text"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                placeholder="Color name (e.g. Red)"
                className="color-name-input"
              />
              <input
                type="color"
                value={newColorHex}
                onChange={(e) => setNewColorHex(e.target.value)}
                className="color-picker"
              />
              <button type="button" onClick={addColor} className="add-button">
                Add
              </button>
            </div>

            {formData.colors.length > 0 && (
              <div className="colors-container">
                {formData.colors.map((color, index) => (
                  <div key={index} className="color-tag">
                    <span className="color-swatch" style={{ backgroundColor: color.hex }}></span>
                    <span className="color-name">{color.name}</span>
                    <button type="button" onClick={() => removeColor(index)} className="remove-tag">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <h2>Product Details</h2>

          <div className="form-group">
            <label htmlFor="description">Description*</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="4"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label htmlFor="material">Material</label>
            <input type="text" id="material" name="material" value={formData.material} onChange={handleInputChange} />
          </div>

          <div className="form-group">
            <label>Features</label>
            <div className="input-with-button">
              <input
                type="text"
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="Add product feature"
              />
              <button type="button" onClick={addFeature} className="add-button">
                Add
              </button>
            </div>

            {formData.features.length > 0 && (
              <div className="tags-container">
                {formData.features.map((feature, index) => (
                  <div key={index} className="tag feature">
                    {feature}
                    <button type="button" onClick={() => removeFeature(feature)} className="remove-tag">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate("/products")} className="cancel-button" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="submit-button" disabled={submitting}>
            {submitting ? "Saving..." : isEditMode ? "Update Product" : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProductForm
