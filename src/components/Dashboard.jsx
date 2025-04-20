"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { getProducts } from "../firebase/productService"
import "../styles/Dashboard.css"

function Dashboard() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    categories: {},
  })

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsData = await getProducts()
        setProducts(productsData)

        // Calculate stats
        const categories = {}
        let lowStock = 0

        productsData.forEach((product) => {
          // Count categories
          if (categories[product.category]) {
            categories[product.category]++
          } else {
            categories[product.category] = 1
          }

          // Count low stock items (less than 5)
          if (product.stock < 5) {
            lowStock++
          }
        })

        setStats({
          totalProducts: productsData.length,
          lowStock,
          categories,
        })
      } catch (error) {
        console.error("Error fetching products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-container">
        <div className="stat-card">
          <h3>Total Products</h3>
          <p className="stat-value">{stats.totalProducts}</p>
          <Link to="/products" className="stat-link">
            View All
          </Link>
        </div>

        <div className="stat-card">
          <h3>Low Stock Items</h3>
          <p className="stat-value">{stats.lowStock}</p>
          <Link to="/products" className="stat-link">
            Check Inventory
          </Link>
        </div>

        <div className="stat-card">
          <h3>Categories</h3>
          <p className="stat-value">{Object.keys(stats.categories).length}</p>
          <Link to="/products" className="stat-link">
            View Categories
          </Link>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/products/add" className="action-button add">
            Add New Product
          </Link>
          <Link to="/products" className="action-button view">
            Manage Products
          </Link>
        </div>
      </div>

      <div className="recent-products">
        <h2>Recent Products</h2>
        <div className="products-grid">
          {products.slice(0, 4).map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image">
                <img src={product.image || "/placeholder.svg"} alt={product.name} />
              </div>
              <div className="product-details">
                <h3>{product.name}</h3>
                <p className="product-category">{product.category}</p>
                <div className="product-price">
                  <span className="current-price">${product.currentPrice}</span>
                  {product.originalPrice > product.currentPrice && (
                    <span className="original-price">${product.originalPrice}</span>
                  )}
                </div>
                <p className="product-stock">Stock: {product.stock}</p>
              </div>
            </div>
          ))}
        </div>
        {products.length > 4 && (
          <Link to="/products" className="view-all">
            View All Products
          </Link>
        )}
      </div>
    </div>
  )
}

export default Dashboard
