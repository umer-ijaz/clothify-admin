import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { getProducts, deleteProduct } from "../firebase/productService"
import { Package, Search, Filter, Trash2, Edit, Plus, Eye, X ,Zap} from "lucide-react"
import { all } from "axios"

function ProductList() {
  const [products, setProducts] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [stockFilter, setStockFilter] = useState("all")
  const [categories, setCategories] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [showFlashSaleOnly, setShowFlashSaleOnly] = useState(false)
  const [privateFilter, setPrivateFilter] = useState("all") // "all", "public", "private"
  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => {
    if (showFlashSaleOnly) {
      const flashSaleItems = allProducts.filter(
        (product) => product.isFlashSale === true
      )
      setProducts(flashSaleItems)
    } else {
      setProducts(allProducts)
    }
  }, [showFlashSaleOnly, allProducts])

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const productsData = await getProducts()
      setProducts(productsData)
      setAllProducts(productsData)
      // Extract unique categories
      const uniqueCategories = [...new Set(productsData.map((product) => product.category))]
      setCategories(uniqueCategories)
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (productId) => {
    setConfirmDelete(productId)
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    try {
      await deleteProduct(confirmDelete)
      setProducts(products.filter((product) => product.id !== confirmDelete))
      setConfirmDelete(null)
    } catch (error) {
      console.error("Error deleting product:", error)
    }
  }

  const filteredProducts = products.filter((product) => {
    // Search term filter (includes name, brand, sku, and productId)
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.brand && product.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (product.productId && product.productId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (product.id && product.id.toLowerCase().includes(searchTerm.toLowerCase()))

    // Category filter
    const matchesCategory = categoryFilter === "" || product.category === categoryFilter

    // Stock filter
    let matchesStock = true
    if (stockFilter === "low") {
      matchesStock = product.stock > 0 && product.stock <= 10
    } else if (stockFilter === "out") {
      matchesStock = product.stock === 0
    }

    // Private filter
    let matchesPrivateFilter = true
    if (privateFilter === "public") {
      matchesPrivateFilter = !product.makeThisProductPrivate
    } else if (privateFilter === "private") {
      matchesPrivateFilter = product.makeThisProductPrivate === true
    }

    return matchesSearch && matchesCategory && matchesStock && matchesPrivateFilter
  })

  const getTotalVariants = (product) => {
    return product.variants ? product.variants.length : 0
  }

  const getTotalSizes = (product) => {
    if (!product.variants) return 0
    return product.variants.reduce((total, variant) => total + variant.sizes.length, 0)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading products...</div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex items-center">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
        </div>
        <Link to="/products/add">
          <button className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            <Plus className="w-4 h-4 mr-2" />
            Add New Product
          </button>
        </Link>
      </div>

      <div className="p-4 mb-6 bg-white rounded-lg shadow-md">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-grow max-w-md">
            <Search className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
            <input
              type="text"
              placeholder="Search by name, brand, SKU, or Product ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 pl-10 pr-4 text-sm border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[180px]">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full py-2 pl-3 pr-8 text-sm bg-white border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <Filter className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 pointer-events-none right-3 top-1/2" />
            </div>
            <div className="relative min-w-[180px]">
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="w-full py-2 pl-3 pr-8 text-sm bg-white border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Stock</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>
              <Filter className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 pointer-events-none right-3 top-1/2" />
            </div>
            <div className="relative min-w-[180px]">
              <select
                value={privateFilter}
                onChange={(e) => setPrivateFilter(e.target.value)}
                className="w-full py-2 pl-3 pr-8 text-sm bg-white border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Products</option>
                <option value="public">Public Only</option>
                <option value="private">Private Only</option>
              </select>
              <Filter className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 pointer-events-none right-3 top-1/2" />
            </div>
            <div>
              <label className="flex items-center mb-6 space-x-2">
                      <input
                        type="checkbox"
                        checked={showFlashSaleOnly}
                        onChange={(e) => setShowFlashSaleOnly(e.target.checked)}
                        className="w-4 h-4 accent-red-500"
                      />
                      <span className="text-sm md:text-base">FlashSales</span>
                    </label>
            </div>
          </div>
        </div>
      </div>

      {filteredProducts?.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg shadow-md">
          <Package className="w-12 h-12 mx-auto mb-2 text-gray-400" />
          <p className="text-lg text-gray-500">No products found matching your filters.</p>
          <button
            onClick={() => {
              setSearchTerm("")
              setCategoryFilter("")
              setStockFilter("all")
              setPrivateFilter("all")
              setShowFlashSaleOnly(false)
            }}
            className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden bg-white rounded-lg shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left bg-gray-50">
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Image</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Name</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Category</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Price</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Stock</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Variants</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="relative w-12 h-12 overflow-hidden rounded-md">
                        <img
                          src={product.variants[0]?.mainImage || "/placeholder.svg"}
                          alt={product.name}
                          className="absolute inset-0 object-cover w-full h-full"
                        />
                        {product.isFlashSale === true ?  <div className="absolute top-0 right-0 px-1 text-xs text-white bg-blue-500 rounded-bl">
                          <Zap className="w-3 h-3" />
                        </div> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <Link to={`/products/${product.id}`} className="text-blue-600 hover:underline">
                          {product.name}
                        </Link>
                        {product.makeThisProductPrivate && (
                          <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
                            🔒 Private
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">${product.currentPrice}</td>
                    <td className="px-4 py-3">
                      {product.stock === 0 ? (
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                          Out of stock
                        </span>
                      ) : product.stock <= 10 ? (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          Low: {product.stock}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          {product.stock}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <div className="flex flex-col">
                        <span className="text-xs">{getTotalVariants(product)} colors</span>
                        <span className="text-xs text-gray-400">{getTotalSizes(product)} sizes</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="sr-only">View</span>
                        </button>
                        <Link to={`/products/edit/${product.id}`}>
                          <button className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                            <Edit className="w-4 h-4" />
                            <span className="sr-only">Edit</span>
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(product.id)}
                          className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="sr-only">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 text-sm text-gray-500 bg-gray-50">
            Showing {filteredProducts.length} of {products.length} products
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">{selectedProduct.name}</h3>
                <button onClick={() => setSelectedProduct(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <img
                    src={selectedProduct.image || "/placeholder.svg"}
                    alt={selectedProduct.name}
                    className="object-cover w-full h-64 rounded-lg"
                  />
                </div>
                <div>
                  <p className="mb-4 text-gray-600">{selectedProduct.description}</p>
                  <div className="space-y-2">
                    <p>
                      <strong>Brand:</strong> {selectedProduct.brand}
                    </p>
                    <p>
                      <strong>SKU:</strong> {selectedProduct.sku}
                    </p>
                    <p>
                      <strong>Price:</strong> ${selectedProduct.currentPrice}
                    </p>
                    <p>
                      <strong>Stock:</strong> {selectedProduct.stock}
                    </p>
                    {selectedProduct.material && (
                      <p>
                        <strong>Material:</strong> {selectedProduct.material}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                <div className="mt-6">
                  <h4 className="mb-4 text-lg font-medium">Color Variants</h4>
                  <div className="space-y-4">
                    {selectedProduct.variants.map((variant, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center mb-3">
                          <span
                            className="w-6 h-6 mr-2 border border-gray-300 rounded-full"
                            style={{ backgroundColor: variant.color.hex }}
                          ></span>
                          <h5 className="font-medium">{variant.color.name}</h5>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <p className="mb-2 text-sm font-medium text-gray-700">Available Sizes:</p>
                            <div className="flex flex-wrap gap-1">
                              {variant.sizes.map((size, sizeIndex) => (
                                <span key={sizeIndex} className="px-2 py-1 text-xs text-green-700 bg-green-100 rounded">
                                  {size}
                                </span>
                              ))}
                            </div>
                            {variant.outOfStockSizes.length > 0 && (
                              <>
                                <p className="mt-3 mb-2 text-sm font-medium text-gray-700">Out of Stock:</p>
                                <div className="flex flex-wrap gap-1">
                                  {variant.outOfStockSizes.map((size, sizeIndex) => (
                                    <span key={sizeIndex} className="px-2 py-1 text-xs text-red-700 bg-red-100 rounded">
                                      {size}
                                    </span>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>

                          <div>
                            {variant.mainImage && (
                              <div className="mb-2">
                                <p className="mb-1 text-sm font-medium text-gray-700">Main Image:</p>
                                <img
                                  src={variant.mainImage || "/placeholder.svg"}
                                  alt={`${variant.color.name} main`}
                                  className="object-cover w-20 h-20 border rounded"
                                />
                              </div>
                            )}
                            {variant.subImages && variant.subImages.length > 0 && (
                              <div>
                                <p className="mb-1 text-sm font-medium text-gray-700">Additional Images:</p>
                                <div className="flex flex-wrap gap-1">
                                  {variant.subImages.slice(0, 4).map((image, imgIndex) => (
                                    <img
                                      key={imgIndex}
                                      src={image || "/placeholder.svg"}
                                      alt={`${variant.color.name} ${imgIndex + 1}`}
                                      className="object-cover w-12 h-12 border rounded"
                                    />
                                  ))}
                                  {variant.subImages.length > 4 && (
                                    <div className="flex items-center justify-center w-12 h-12 text-xs text-gray-500 bg-gray-100 border rounded">
                                      +{variant.subImages.length - 4}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedProduct.features && selectedProduct.features.length > 0 && (
                <div className="mt-6">
                  <h4 className="mb-2 text-lg font-medium">Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.features.map((feature, index) => (
                      <span key={index} className="px-3 py-1 text-sm text-blue-700 bg-blue-100 rounded-full">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg">
            <h3 className="mb-4 text-lg font-medium">Confirm Delete</h3>
            <p className="mb-6 text-gray-600">
              Are you sure you want to delete this product? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductList
