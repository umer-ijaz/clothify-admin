"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "../styles/ProductList.css"
import { getFlashProducts, deleteFlashProduct } from "../firebase/flashproductService"
import { getCategories } from "../firebase/categoryService"

function FlashsaleList() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [categories, setCategories] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      // Fetch products
      const productsData = await getFlashProducts()
      setProducts(productsData)
      
      // Fetch categories from categories collection
      const categoriesData = await getCategories()
      setCategories(categoriesData)
    } catch (error) {
      console.error("Error fetching data:", error)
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
      await deleteFlashProduct(confirmDelete)
      setProducts(products.filter((product) => product.id !== confirmDelete))
      setConfirmDelete(null)
    } catch (error) {
      console.error("Error deleting product:", error)
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "" || product.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  if (loading) {
    return <div className="loading">Loading products...</div>
  }

  return (
    <div className="product-list-container">
      <div className="product-list-header">
        <h1>Flash Sale Products</h1>
        <Link to="/flashsale/add" className="add-product-button">
          Add New Product
        </Link>
      </div>

      <div className="filters">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="category-filter">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="category-select"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.data.title.toLowerCase()}>
                {category.data.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="no-products">
          <p>No products found.</p>
        </div>
      ) : (
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className="product-image-cell">
                    <img src={product.image || "/placeholder.svg"} alt={product.name} className="product-thumbnail" />
                  </td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>${product.currentPrice}</td>
                  <td className={product.stock < 5 ? "low-stock" : ""}>{product.stock}</td>
                  <td className="actions-cell">
                    <Link to={`/flashsale/edit/${product.id}`} className="edit-button">
                      Edit
                    </Link>
                    <button onClick={() => handleDeleteClick(product.id)} className="delete-button">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmDelete && (
        <div className="delete-modal">
          <div className="delete-modal-content">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="delete-modal-actions">
              <button onClick={() => setConfirmDelete(null)} className="cancel-button">
                Cancel
              </button>
              <button onClick={handleConfirmDelete} className="confirm-delete-button">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FlashsaleList
