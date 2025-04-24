"use client"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./contexts/AuthContext"
import Dashboard from "./components/Dashboard"
import Login from "./components/Login"
import ProductForm from "./components/ProductForm"
import ProductList from "./components/ProductList"
import Sidebar from "./components/Sidebar"
import Header from "./components/Header"
import Carousel from "./pages/Carousel"
import OrdersPage from "./pages/Orders"
import "./App.css"
import TaxManagement from './pages/TaxManagement'
import ServicePage from './pages/Services'
function App() {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <Router>
      <div className="app">
        {currentUser && <Sidebar />}
        <div className="main-content">
          {currentUser && <Header />}
          <Routes>
            <Route path="/tax" element={currentUser ? <TaxManagement /> : <Navigate to="/login" />} />
            <Route path="/login" element={currentUser ? <Navigate to="/" /> : <Login />} />
            <Route path="/" element={currentUser ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/products" element={currentUser ? <ProductList /> : <Navigate to="/login" />} />
            <Route path="/products/add" element={currentUser ? <ProductForm /> : <Navigate to="/login" />} />
            <Route path="/products/edit/:id" element={currentUser ? <ProductForm /> : <Navigate to="/login" />} />
            <Route path="/carousel" element={currentUser ? <Carousel /> : <Navigate to="/carousel" />} />
            <Route path="/order" element={currentUser ? <OrdersPage /> : <Navigate to="/order" />} />
            <Route path="/services" element={currentUser ? <ServicePage /> : <Navigate to="/services" />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App
