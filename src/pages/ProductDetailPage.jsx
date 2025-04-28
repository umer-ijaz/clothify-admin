"use client";

import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getProduct, getProductReviews } from "../firebase/productService"; // Assuming getProductReviews exists
import { getFlashProduct } from "../firebase/flashproductService";
import { Star, ArrowLeft } from "lucide-react";

// Helper to format date (you might have this elsewhere)
const formatDate = (timestamp) => {
  if (!timestamp || !timestamp.seconds) return "N/A";
  return new Date(timestamp.seconds * 1000).toLocaleDateString();
};

function ProductDetailPage({ isFlashSale }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      setError(null);
      try {
        let productData;
        if (isFlashSale) {
          productData = await getFlashProduct(id);
          // Flash sale items don't have reviews in the specified structure
          setReviews([]);
        } else {
          productData = await getProduct(id);
          // Fetch reviews only for regular products
          const reviewsData = await getProductReviews(id);
          setReviews(reviewsData);
        }
        setProduct(productData);
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError(isFlashSale ? "Failed to load flash sale item details." : "Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProductData();
    }
  }, [id, isFlashSale]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-100px)]">
        <div className="text-lg font-medium">Loading details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-6 px-4 text-center text-red-600">
        {error}
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto py-6 px-4 text-center text-gray-500">
        Product not found.
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  const collectionPath = isFlashSale ? "/flashsale" : "/products";

  return (
    <div className="container mx-auto py-8 px-4">
      <button
        onClick={() => navigate(collectionPath)}
        className="mb-6 inline-flex items-center text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to {isFlashSale ? "Flash Sale List" : "Product List"}
      </button>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Product Header */}
        <div className="p-6 border-b">
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          <p className="text-sm text-gray-500">
            Category: <span className="font-medium text-gray-700">{product.category}</span> | Brand: <span className="font-medium text-gray-700">{product.brand || 'N/A'}</span> | SKU: <span className="font-medium text-gray-700">{product.sku || 'N/A'}</span>
          </p>
          <div className="mt-3 flex items-center gap-4">
            <span className="text-2xl font-bold text-red-600">${product.currentPrice}</span>
            {product.originalPrice > product.currentPrice && (
              <span className="text-lg line-through text-gray-500">${product.originalPrice}</span>
            )}
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              Stock: {product.stock}
            </span>
          </div>
        </div>

        {/* Product Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Images */}
          <div className="md:col-span-1 space-y-4">
            <h2 className="text-lg font-semibold mb-2">Images</h2>
            {product.image && (
              <img src={product.image} alt={product.name} className="w-full rounded-md border object-cover aspect-square" />
            )}
            {product.images && product.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {product.images.map((imgUrl, index) => (
                  <img key={index} src={imgUrl} alt={`Sub image ${index + 1}`} className="w-full rounded border object-cover aspect-square" />
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-2">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{product.description || "No description available."}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-800">Material</h3>
                <p className="text-gray-600">{product.material || 'N/A'}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Rating</h3>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-5 w-5 ${i < Math.round(product.rating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">({product.reviewsCount || 0} reviews)</span>
                </div>
              </div>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-800 mb-1">Available Sizes</h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => <span key={size} className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-sm">{size}</span>)}
                </div>
              </div>
            )}
            {product.outOfStockSizes && product.outOfStockSizes.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-800 mb-1">Out of Stock Sizes</h3>
                <div className="flex flex-wrap gap-2">
                  {product.outOfStockSizes.map(size => <span key={size} className="bg-red-100 text-red-800 px-2 py-0.5 rounded text-sm line-through">{size}</span>)}
                </div>
              </div>
            )}
            {product.colors && product.colors.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-800 mb-1">Colors</h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <span key={color.name} className="flex items-center border rounded px-2 py-0.5 text-sm">
                      <span className="w-3 h-3 rounded-full mr-1.5 border" style={{ backgroundColor: color.hex }}></span>
                      {color.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {product.features && product.features.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-800 mb-1">Features</h3>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  {product.features.map((feature, index) => <li key={index}>{feature}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section (Only for regular products) */}
        {!isFlashSale && (
          <div className="p-6 border-t">
            <h2 className="text-xl font-semibold mb-4">Customer Reviews ({reviews.length})</h2>
            {reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map(review => (
                  <div key={review.id} className="border-b pb-4 last:border-b-0">
                    <div className="flex items-center mb-1">
                      <span className="font-semibold mr-3">{review.name || 'Anonymous'}</span>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <span className="ml-auto text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No reviews yet for this product.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetailPage;