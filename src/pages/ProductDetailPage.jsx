"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getProduct, getProductReviews } from "../firebase/productService" // Assuming getProductReviews exists
import { getFlashProduct } from "../firebase/flashproductService"
import { Star, ArrowLeft, Package, Tag, Truck, ShoppingBag, Loader2, AlertTriangle, ImageIcon } from 'lucide-react'

// Helper to format date
const formatDate = (timestamp) => {
  if (!timestamp || !timestamp.seconds) return "N/A"
  return new Date(timestamp.seconds * 1000).toLocaleDateString()
}

function ProductDetailPage({ isFlashSale = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [mainImage, setMainImage] = useState("")
  const [allImages, setAllImages] = useState([])

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true)
      setError(null)
      try {
        let productData
        if (isFlashSale) {
          productData = await getFlashProduct(id)
          // Flash sale items don't have reviews in the specified structure
          setReviews([])
        } else {
          productData = await getProduct(id)
          // Fetch reviews only for regular products
          const reviewsData = await getProductReviews(id)
          setReviews(reviewsData || [])
        }
        setProduct(productData)

        // Set up images
        if (productData) {
          setMainImage(productData.image || "")
          const images = []
          if (productData.image) {
            images.push(productData.image)
          }
          if (productData.images && Array.isArray(productData.images)) {
            images.push(...productData.images)
          }
          setAllImages(images)
        }
      } catch (err) {
        console.error("Error fetching product details:", err)
        setError(isFlashSale ? "Failed to load flash sale item details." : "Failed to load product details.")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchProductData()
    }
  }, [id, isFlashSale])

  const handleImageClick = (imageUrl) => {
    setMainImage(imageUrl)
  }

  if (loading) {
    return (
      <div className="container px-4 py-6 mx-auto">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-12 h-12 mb-4 text-blue-600 animate-spin" />
          <h2 className="text-xl font-medium text-gray-700">Loading product details...</h2>
          <p className="mt-2 text-gray-500">Please wait while we fetch the product information</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container px-4 py-6 mx-auto">
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <div className="p-4 mb-4 bg-red-100 rounded-full">
            <AlertTriangle className="w-12 h-12 text-red-600" />
          </div>
          <h2 className="text-xl font-medium text-gray-700">Something went wrong</h2>
          <p className="mt-2 text-red-600">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center px-4 py-2 mt-6 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </button>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container px-4 py-6 mx-auto">
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <div className="p-4 mb-4 rounded-full bg-amber-100">
            <Package className="w-12 h-12 text-amber-600" />
          </div>
          <h2 className="text-xl font-medium text-gray-700">Product Not Found</h2>
          <p className="mt-2 text-gray-500">The product you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center px-4 py-2 mt-6 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </button>
        </div>
      </div>
    )
  }

  const collectionPath = isFlashSale ? "/flashsale" : "/products"

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate(collectionPath)}
          className="p-2 mr-4 transition-colors rounded-full hover:bg-gray-100"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="flex items-center text-2xl font-bold">
          {isFlashSale ? (
            <>
              <ShoppingBag className="w-6 h-6 mr-2 text-yellow-500" />
              Flash Sale Product Details
            </>
          ) : (
            <>
              <Package className="w-6 h-6 mr-2 text-blue-600" />
              Product Details
            </>
          )}
        </h1>
      </div>

      <div className="overflow-hidden bg-white rounded-lg shadow-md">
        {/* Product Header */}
        <div className="p-6 border-b">
          <h2 className="mb-2 text-2xl font-bold">{product.name}</h2>
          <div className="flex flex-wrap items-center text-sm text-gray-500 gap-x-4 gap-y-2">
            <div className="flex items-center">
              <Tag className="w-4 h-4 mr-1 text-gray-400" />
              <span className="font-medium text-gray-700">{product.category || "Uncategorized"}</span>
            </div>
            <div className="flex items-center">
              <Package className="w-4 h-4 mr-1 text-gray-400" />
              <span className="font-medium text-gray-700">{product.brand || "N/A"}</span>
            </div>
            <div className="flex items-center">
              <Truck className="w-4 h-4 mr-1 text-gray-400" />
              <span className="font-medium text-gray-700">SKU: {product.sku || "N/A"}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <span className="text-2xl font-bold text-blue-600">${product.currentPrice}</span>
            {product.originalPrice > product.currentPrice && (
              <span className="text-lg text-gray-500 line-through">${product.originalPrice}</span>
            )}
            {product.originalPrice > product.currentPrice && (
              <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">
                Save ${(product.originalPrice - product.currentPrice).toFixed(2)}
              </span>
            )}
            <span
              className={`ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium ${
                product.stock > 10
                  ? "bg-green-100 text-green-800"
                  : product.stock > 0
                  ? "bg-amber-100 text-amber-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {product.stock > 10
                ? `In Stock (${product.stock})`
                : product.stock > 0
                ? `Low Stock (${product.stock})`
                : "Out of Stock"}
            </span>
          </div>
        </div>

        {/* Product Body */}
        <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-3">
          {/* Images */}
          <div className="space-y-4 md:col-span-1">
            <h3 className="flex items-center mb-2 text-lg font-semibold">
              <ImageIcon className="w-5 h-5 mr-2 text-blue-600" />
              Product Images
            </h3>

            {/* Main Image */}
            <div className="overflow-hidden border rounded-lg bg-gray-50">
              {mainImage ? (
                <img
                  src={mainImage || "/placeholder.svg"}
                  alt={product.name}
                  className="object-contain w-full mx-auto h-80"
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder.svg"
                    e.currentTarget.onerror = null
                  }}
                />
              ) : (
                <div className="flex items-center justify-center w-full bg-gray-100 h-80">
                  <ImageIcon className="w-16 h-16 text-gray-300" />
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {allImages.map((imgUrl, index) => (
                  <div
                    key={index}
                    className={`border rounded cursor-pointer overflow-hidden aspect-square ${
                      mainImage === imgUrl ? "ring-2 ring-blue-500" : "hover:opacity-80"
                    }`}
                    onClick={() => handleImageClick(imgUrl)}
                  >
                    <img
                      src={imgUrl || "/placeholder.svg"}
                      alt={`${product.name} view ${index + 1}`}
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg"
                        e.currentTarget.onerror = null
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6 md:col-span-2">
            <div>
              <h3 className="mb-2 text-lg font-semibold">Description</h3>
              <div className="p-4 text-gray-700 whitespace-pre-wrap rounded-lg bg-gray-50">
                {product.description || "No description available."}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Material */}
              {product.material && (
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 font-medium text-gray-800">Material</h4>
                  <p className="text-gray-600">{product.material}</p>
                </div>
              )}

              {/* Rating */}
              <div className="p-4 rounded-lg bg-gray-50">
                <h4 className="mb-2 font-medium text-gray-800">Rating</h4>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.round(product.rating || 0) ? "text-yellow-400 fill-current" : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">({product.reviewsCount || 0} reviews)</span>
                </div>
              </div>
            </div>

            {/* Variants */}
            <div className="space-y-4">
              {/* Sizes */}
              {((product.sizes && product.sizes.length > 0) || (product.size && product.size.length > 0)) && (
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 font-medium text-gray-800">Available Sizes</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.size ? (
                      <span className="px-3 py-1 text-sm font-medium text-blue-800 bg-blue-100 rounded-full">
                        {product.size}
                      </span>
                    ) : (
                      product.sizes &&
                      product.sizes.map((size) => (
                        <span
                          key={size}
                          className="px-3 py-1 text-sm font-medium text-blue-800 bg-blue-100 rounded-full"
                        >
                          {size}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Out of Stock Sizes */}
              {product.outOfStockSizes && product.outOfStockSizes.length > 0 && (
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 font-medium text-gray-800">Out of Stock Sizes</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.outOfStockSizes.map((size) => (
                      <span
                        key={size}
                        className="px-3 py-1 text-sm font-medium text-red-800 line-through bg-red-100 rounded-full"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 font-medium text-gray-800">Colors</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <span
                        key={color.name}
                        className="flex items-center px-3 py-1 text-sm bg-white border rounded-full"
                      >
                        <span
                          className="w-4 h-4 rounded-full mr-1.5 border"
                          style={{ backgroundColor: color.hex }}
                        ></span>
                        {color.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Features */}
              {product.features && product.features.length > 0 && (
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 font-medium text-gray-800">Features</h4>
                  <ul className="space-y-1 text-gray-600 list-disc list-inside">
                    {product.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section (Only for regular products) */}
        {!isFlashSale && (
          <div className="p-6 border-t">
            <h3 className="flex items-center mb-4 text-lg font-semibold">
              <Star className="w-5 h-5 mr-2 text-yellow-500" />
              Customer Reviews ({reviews.length})
            </h3>
            {reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="p-4 rounded-lg bg-gray-50">
                    <div className="flex items-center mb-2">
                      <span className="mr-3 font-semibold">{review.name || "Anonymous"}</span>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="ml-auto text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center rounded-lg bg-gray-50">
                <Star className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-gray-500">No reviews yet for this product.</p>
                <p className="mt-1 text-sm text-gray-400">Be the first to leave a review!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetailPage
