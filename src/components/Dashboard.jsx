"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  Package,
  AlertTriangle,
  Tag,
  Zap,
  ShoppingCart,
  ImageIcon,
  Percent,
  Plus,
  Settings,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { getProducts } from "../firebase/productService"
import { getFlashProducts } from "../firebase/flashproductService"
import { getCarouselImages } from "../firebase/carouselService"
import { fetchAllOrders } from "../firebase/firebaseOrder"
import { getTaxValue } from "../firebase/taxService"
import { useDelivery } from "../contexts/DeliveryContext"
import { useExpressDelivery } from "../contexts/ExpressDeliveryContext"

export default function Dashboard() {
  const { tax: taxValue } = useTax() || { tax: 0 }
  const { deliveryPrice } = useDelivery() || { deliveryPrice: 0 }
  const { expressDeliveryPrice } = useExpressDelivery() || { expressDeliveryPrice: 0 }

  const [products, setProducts] = useState([])
  const [flashProducts, setFlashProducts] = useState([])
  const [carouselImages, setCarouselImages] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0)

  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    outOfStock: 0,
    categories: {},
    flashTotalProducts: 0,
    flashLowStock: 0,
    flashOutOfStock: 0,
    flashCategories: {},
    ordersByStatus: {
      Pending: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all required data
        const [
          productsData,
          flashProductsData,
          carouselImagesData,
          ordersData,
          tax,
          delivery
        ] = await Promise.all([
          getProducts(),
          getFlashProducts(),
          getCarouselImages(),
          fetchAllOrders(),
          getTaxValue(),
          getDeliveryPrice()
        ])

        setProducts(productsData)
        setFlashProducts(flashProductsData)
        setCarouselImages(carouselImagesData)
        setOrders(ordersData)
        setTaxValue(tax)
        setDeliveryPrice(delivery)

        // Process regular products stats
        const categories = {}
        let lowStock = 0
        let outOfStock = 0

        productsData.forEach((product) => {
          categories[product.category] = (categories[product.category] || 0) + 1

          if (product.stock === 0) {
            outOfStock++
          } else if (product.stock < 10) {
            lowStock++
          }
        })

        // Process flash products stats
        const flashCategories = {}
        let flashLowStock = 0
        let flashOutOfStock = 0

        flashProductsData.forEach((product) => {
          flashCategories[product.category] = (flashCategories[product.category] || 0) + 1

          if (product.stock === 0) {
            flashOutOfStock++
          } else if (product.stock < 10) {
            flashLowStock++
          }
        })

        // Process orders by status
        const ordersByStatus = {
          Pending: 0,
          Processing: 0,
          Shipped: 0,
          Delivered: 0,
          Cancelled: 0,
        }

        ordersData.forEach((order) => {
          const status = order?.status
          if (status && ordersByStatus.hasOwnProperty(status)) {
            ordersByStatus[status]++
          }
        })

        // Set the final stats
        setStats({
          totalProducts: productsData.length,
          lowStock,
          outOfStock,
          categories,
          flashTotalProducts: flashProductsData.length,
          flashLowStock,
          flashOutOfStock,
          flashCategories,
          ordersByStatus,
        })

        console.log("Fetched Orders Data:", ordersData) // Correct logging
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Optional: to see when 'orders' updates
  useEffect(() => {
    console.log("Updated Orders State:", orders)
  }, [orders])

  const nextCarouselSlide = () => {
    setActiveCarouselIndex((prev) => (prev === carouselImages.length - 1 ? 0 : prev + 1))
  }

  const prevCarouselSlide = () => {
    setActiveCarouselIndex((prev) => (prev === 0 ? carouselImages.length - 1 : prev - 1))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-6 mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      {/* Regular Products Section */}
      <section>
        <div className="flex flex-col items-start justify-between gap-2 mb-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">Products</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/products/add">
              <button className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </button>
            </Link>
            <Link to="/products">
              <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <Package className="w-4 h-4 mr-2" />
                Manage Products
              </button>
            </Link>
            <Link to="/categories">
              <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <Tag className="w-4 h-4 mr-2" />
                Categories
              </button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Total Products Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Total Products</h3>
              <Package className="w-4 h-4 text-gray-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.totalProducts}</div>
              <p className="text-xs text-gray-500">{Object.keys(stats.categories).length} categories</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/products" className="text-xs text-blue-500 hover:underline">
                View All Products
              </Link>
            </div>
          </div>

          {/* Low Stock Items Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Low Stock Items</h3>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.lowStock}</div>
              <p className="text-xs text-gray-500">Products with less than 10 items in stock</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/products" className="text-xs text-blue-500 hover:underline">
                Check Inventory
              </Link>
            </div>
          </div>

          {/* Out of Stock Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Out of Stock</h3>
              <XCircle className="w-4 h-4 text-red-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.outOfStock}</div>
              <p className="text-xs text-gray-500">Products with 0 items in stock</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/products" className="text-xs text-blue-500 hover:underline">
                Manage Inventory
              </Link>
            </div>
          </div>

          {/* Product Categories Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Product Categories</h3>
              <Tag className="w-4 h-4 text-gray-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{Object.keys(stats.categories).length}</div>
              <div className="flex flex-wrap gap-1 mt-2">
                {Object.keys(stats.categories)
                  .slice(0, 5)
                  .map((category) => (
                    <span
                      key={category}
                      className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold"
                    >
                      {category} ({stats.categories[category]})
                    </span>
                  ))}
                {Object.keys(stats.categories).length > 5 && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold">
                    +{Object.keys(stats.categories).length - 5} more
                  </span>
                )}
              </div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/categories" className="text-xs text-blue-500 hover:underline">
                Manage Categories
              </Link>
            </div>
          </div>
        </div>

        {/* Low Stock Products */}
        {stats.lowStock > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Low Stock Products</h3>
              <Link to="/products">
                <button className="text-sm text-blue-500 hover:underline">View All</button>
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products
                .filter((product) => product.stock > 0 && product.stock < 10)
                .slice(0, 8)
                .map((product) => (
                  <div key={product.id} className="overflow-hidden bg-white rounded-lg shadow-md">
                    <div className="relative aspect-square">
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        className="absolute inset-0 object-cover w-full h-full"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold truncate">{product.name}</h3>
                      <p className="text-sm text-gray-500 truncate">{product.category}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1">
                          <span className="font-medium">${product.currentPrice}</span>
                          {product.originalPrice > product.currentPrice && (
                            <span className="text-sm text-gray-500 line-through">${product.originalPrice}</span>
                          )}
                        </div>
                        <span className="text-sm font-medium text-amber-500">Stock: {product.stock}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Out of Stock Products */}
        {stats.outOfStock > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Out of Stock Products</h3>
              <Link to="/products">
                <button className="text-sm text-blue-500 hover:underline">View All</button>
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products
                .filter((product) => product.stock === 0)
                .slice(0, 8)
                .map((product) => (
                  <div key={product.id} className="overflow-hidden bg-white rounded-lg shadow-md">
                    <div className="relative aspect-square">
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        className="absolute inset-0 object-cover w-full h-full opacity-70"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="px-3 py-1 text-sm font-medium text-white bg-red-500 rounded-full">
                          Out of Stock
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold truncate">{product.name}</h3>
                      <p className="text-sm text-gray-500 truncate">{product.category}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1">
                          <span className="font-medium">${product.currentPrice}</span>
                          {product.originalPrice > product.currentPrice && (
                            <span className="text-sm text-gray-500 line-through">${product.originalPrice}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </section>

      <div className="my-8 border-t"></div>

      {/* Flash Sale Products Section */}
      <section>
        <div className="flex flex-col items-start justify-between gap-2 mb-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">Flash Sale Products</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/flashsale/add">
              <button className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <Plus className="w-4 h-4 mr-2" />
                Add Flash Product
              </button>
            </Link>
            <Link to="/flashsale">
              <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <Zap className="w-4 h-4 mr-2" />
                Manage Flash Sale
              </button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Flash Sale Products Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Flash Sale Products</h3>
              <Zap className="w-4 h-4 text-yellow-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.flashTotalProducts}</div>
              <p className="text-xs text-gray-500">{Object.keys(stats.flashCategories).length} categories</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/flashsale" className="text-xs text-blue-500 hover:underline">
                View Flash Sale Products
              </Link>
            </div>
          </div>

          {/* Flash Sale Low Stock Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Flash Sale Low Stock</h3>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.flashLowStock}</div>
              <p className="text-xs text-gray-500">Flash sale products with less than 10 items</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/flashsale" className="text-xs text-blue-500 hover:underline">
                Check Flash Sale Inventory
              </Link>
            </div>
          </div>

          {/* Flash Sale Out of Stock Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Flash Sale Out of Stock</h3>
              <XCircle className="w-4 h-4 text-red-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.flashOutOfStock}</div>
              <p className="text-xs text-gray-500">Flash sale products with 0 items in stock</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/flashsale" className="text-xs text-blue-500 hover:underline">
                Manage Flash Sale Inventory
              </Link>
            </div>
          </div>

          {/* Flash Sale Categories Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Flash Sale Categories</h3>
              <Tag className="w-4 h-4 text-yellow-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{Object.keys(stats.flashCategories).length}</div>
              <div className="flex flex-wrap gap-1 mt-2">
                {Object.keys(stats.flashCategories)
                  .slice(0, 5)
                  .map((category) => (
                    <span
                      key={category}
                      className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold"
                    >
                      {category} ({stats.flashCategories[category]})
                    </span>
                  ))}
                {Object.keys(stats.flashCategories).length > 5 && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold">
                    +{Object.keys(stats.flashCategories).length - 5} more
                  </span>
                )}
              </div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/categories" className="text-xs text-blue-500 hover:underline">
                Manage Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="my-8 border-t"></div>

      {/* Order Status Section */}
      <section>
        <div className="flex flex-col items-start justify-between gap-2 mb-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">Order Status</h2>
          <Link to="/order">
            <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Manage Orders
            </button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {/* Pending Orders Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Pending</h3>
              <Clock className="w-4 h-4 text-blue-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.ordersByStatus.Pending}</div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <p className="text-xs text-gray-500">Awaiting processing</p>
            </div>
          </div>

          {/* Processing Orders Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Processing</h3>
              <ShoppingCart className="w-4 h-4 text-purple-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.ordersByStatus.Processing}</div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <p className="text-xs text-gray-500">Currently being processed</p>
            </div>
          </div>

          {/* Shipped Orders Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Shipped</h3>
              <Truck className="w-4 h-4 text-amber-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.ordersByStatus.Shipped}</div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <p className="text-xs text-gray-500">On the way to customer</p>
            </div>
          </div>

          {/* Delivered Orders Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Delivered</h3>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.ordersByStatus.Delivered}</div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <p className="text-xs text-gray-500">Successfully delivered</p>
            </div>
          </div>

          {/* Cancelled Orders Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Cancelled</h3>
              <XCircle className="w-4 h-4 text-red-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{stats.ordersByStatus.Cancelled}</div>
            </div>
            <div className="pt-3 mt-3 border-t">
              <p className="text-xs text-gray-500">Order has been cancelled</p>
            </div>
          </div>
        </div>
      </section>

      <div className="my-8 border-t"></div>

      {/* Carousel Section */}
      <section>
        <div className="flex flex-col items-start justify-between gap-2 mb-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">Carousel Images</h2>
          <Link to="/carousel">
            <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <Settings className="w-4 h-4 mr-2" />
              Manage Carousel
            </button>
          </Link>
        </div>

        {carouselImages.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md p-4 max-w-[500px] mx-auto">
            <div className="relative">
              <div className="overflow-hidden rounded-lg">
                <div
                  className="flex transition-transform duration-300 ease-in-out"
                  style={{ transform: `translateX(-${activeCarouselIndex * 100}%)` }}
                >
                  {carouselImages.map((image) => (
                    <div key={image.id} className="min-w-full">
                      <div className="p-1">
                        <div className="overflow-hidden bg-white rounded-lg">
                          <div className="flex items-center justify-center aspect-video">
                            <img
                              src={image.url || "/placeholder.svg"}
                              alt={image.title || "Carousel image"}
                              className="object-cover w-1/2 h-full rounded-md"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {carouselImages.length > 1 && (
                <>
                  <button
                    onClick={prevCarouselSlide}
                    className="absolute p-2 -translate-y-1/2 bg-white rounded-full shadow-md left-2 top-1/2 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Previous slide"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    onClick={nextCarouselSlide}
                    className="absolute p-2 -translate-y-1/2 bg-white rounded-full shadow-md right-2 top-1/2 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Next slide"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 max-w-[500px] mx-auto">
            <div className="flex flex-col items-center justify-center">
              <ImageIcon className="w-12 h-12 mb-2 text-gray-400" />
              <p className="text-gray-500">No carousel images found</p>
            </div>
          </div>
        )}
      </section>

      <div className="my-8 border-t"></div>

      {/* Tax Settings Section */}
      <section>
        <div className="flex flex-col items-start justify-between gap-2 mb-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">Tax Settings</h2>
          <Link to="/tax">
            <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <Percent className="w-4 h-4 mr-2" />
              Manage Tax
            </button>
          </Link>
        </div>

        <div className="p-4 bg-white rounded-lg shadow-md">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium text-gray-700">Current Tax Rate</h3>
            <Percent className="w-4 h-4 text-gray-500" />
          </div>
          <div className="py-2">
            <div className="text-2xl font-bold">{taxValue}%</div>
            <p className="text-xs text-gray-500">Applied to all orders</p>
          </div>
          <div className="pt-3 mt-3 border-t">
            <Link to="/tax" className="text-xs text-blue-500 hover:underline">
              Update Tax Settings
            </Link>
          </div>
        </div>
      </section>

      {/* Delivery Price Section */}
      <section>
        <div className="flex flex-col items-start justify-between gap-2 mb-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">Delivery Management</h2>
          <div className="flex gap-2">
            <Link to="/delivery-price">
              <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                <Truck className="w-4 h-4 mr-2" />
                Standard Delivery
              </button>
            </Link>
            <Link to="/express-delivery">
              <button className="inline-flex items-center justify-center rounded-md border border-orange-300 bg-white px-3 py-1.5 text-sm font-medium text-orange-700 hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2">
                <Zap className="w-4 h-4 mr-2" />
                Express Delivery
              </button>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Current Tax Rate Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Current Tax Rate</h3>
              <Percent className="w-4 h-4 text-gray-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">{taxValue}%</div>
              <p className="text-xs text-gray-500">Applied to all orders</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/tax" className="text-xs text-blue-500 hover:underline">
                Update Tax Settings
              </Link>
            </div>
          </div>

          {/* Standard Delivery Price Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Standard Delivery</h3>
              <Truck className="w-4 h-4 text-blue-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">${deliveryPrice.toFixed(2)}</div>
              <p className="text-xs text-gray-500">2-5 business days</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/delivery-price" className="text-xs text-blue-500 hover:underline">
                Update Standard Delivery
              </Link>
            </div>
          </div>

          {/* Express Delivery Price Card */}
          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex flex-row items-center justify-between pb-2">
              <h3 className="text-sm font-medium text-gray-700">Express Delivery</h3>
              <Zap className="w-4 h-4 text-orange-500" />
            </div>
            <div className="py-2">
              <div className="text-2xl font-bold">${expressDeliveryPrice.toFixed(2)}</div>
              <p className="text-xs text-gray-500">Within 24 hours</p>
            </div>
            <div className="pt-3 mt-3 border-t">
              <Link to="/express-delivery" className="text-xs text-orange-500 hover:underline">
                Update Express Delivery
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
