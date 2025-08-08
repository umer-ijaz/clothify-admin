"use client"

import { Link, useLocation } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import "../styles/Sidebar.css"
import { FaEdit, FaImages, FaPeopleCarry } from 'react-icons/fa';
import { FaClipboardList, FaCogs, FaBolt } from "react-icons/fa";
import { FaChartBar } from "react-icons/fa"; // Replace FaCogs
import { TbTax } from "react-icons/tb";
import { FaGift } from "react-icons/fa";

import {
  Layout,
  Truck,
  CornerDownLeft, // Import the icon
  Megaphone
} from "lucide-react";


function Sidebar() {
  const location = useLocation()
  const { logout } = useAuth()

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  }

  return (
    <>

      <div className="overflow-y-auto sidebar">
        <div className="sidebar-header">
          <h2>Product Admin</h2>
        </div>

        <nav className="sidebar-nav">
          <Link to="/" className={`nav-item ${isActive("/") ? "active" : ""}`}>
            <i className="nav-icon dashboard-icon"></i>
            Dashboard
          </Link>
        <Link
            to="/categories"
            className={`nav-item ${isActive("/categories") ? "active" : ""}`}
          >
            <FaPeopleCarry className="w-5 h-5 nav-icon" />
            Categories
          </Link>
          <Link
            to="/products"
            className={`nav-item ${isActive("/products") || location.pathname.includes("/products/") ? "active" : ""}`}
          >
            <i className="nav-icon products-icon"></i>
            Products
          </Link>
  
          <Link
            to="/flashsale"
            className={`nav-item ${isActive("/flashsale") || location.pathname.includes("/flashsale/") ? "active" : ""}`}
          >
            <FaBolt className="nav-icon" />
            Flash Sale Products
          </Link>
          <Link
  to="/announcement"
  className={`nav-item ${isActive("/announcement") ? "active" : ""}`}
>
  <Megaphone className="w-5 h-5 nav-icon" />
  <span>Announcement</span>
</Link>
<Link
  to="/promopage"
  className={`nav-item ${isActive("/promopage") ? "active" : ""}`}
>
  <FaGift className="w-5 h-5 nav-icon" />
  <span>Promo Page</span>
</Link>


          <Link
            to="/carousel"
            className={`nav-item ${isActive("/carousel") || location.pathname.includes("/carousel/") ? "active" : ""}`}
          >
            <FaImages className="w-5 h-5 nav-icon" />
            <span>Carousel</span>
          </Link>
          <Link
            to="/order"
            className={`nav-item ${isActive("/order") || location.pathname.includes("/order/") ? "active" : ""}`}
          >
            <FaClipboardList className="w-5 h-5 nav-icon" />
            <span>Order</span>
          </Link>
          <Link
            to="/tax"
            className={`nav-item ${isActive("/tax") || location.pathname.includes("/tax/") ? "active" : ""}`}
          >
            <TbTax className="w-5 h-5 nav-icon" />
            <span>Tax</span>
          </Link>

          <Link
            to="/services"
            className={`nav-item ${isActive("/services") || location.pathname.includes("/services/") ? "active" : ""}`}
          >
            <FaCogs className="w-5 h-5 nav-icon" />
            <span>Services</span>
          </Link>
          <Link
            to="/aboutus"
            className={`nav-item ${isActive("/aboutus") || location.pathname.includes("/aboutus/") ? "active" : ""}`}
          >
            <FaEdit className="w-5 h-5 nav-icon" />
            <span>About Us</span>
          </Link>
          <Link
            to="/homeService"
            className={`nav-item ${isActive("/homeService") || location.pathname.includes("/homeService/") ? "active" : ""}`}
          >
            <FaCogs className="w-5 h-5 nav-icon" />
            <span>Home Services</span>
          </Link>
     <Link
  to="/impression"
  className={`nav-item ${
    isActive("/impression") || location.pathname.includes("/impression/") ? "active" : ""
  }`}
>
  <FaChartBar className="w-5 h-5 nav-icon" />
  <span>Impression</span>
</Link>
          <Link
            to="/footer"
            className={`nav-item ${isActive("/footer") || location.pathname.includes("/footer/") ? "active" : ""}`}
          >
            <Layout className="w-5 h-5 nav-icon" />
            <span>Footer Info</span>
          </Link>
          <Link
            to="/delivery-price"
            className={`nav-item ${isActive("/delivery-price") || location.pathname.includes("/delivery-price/") ? "active" : ""}`}
          >
            <Truck className="w-5 h-5 nav-icon" />
            <span>Delivery Price</span>
          </Link>
          <Link
            to="/express-delivery"
            className={`nav-item ${isActive("/express-delivery") || location.pathname.includes("/express-delivery/") ? "active" : ""}`}
          >
            <Truck className="w-5 h-5 nav-icon" />
            <span>Express Delivery Price</span>
          </Link>
          <Link
            to="/delivery-warranty"
            className={`nav-item ${isActive("/delivery-warranty") ? "active" : ""}`}
          >
            <Truck className="w-5 h-5 nav-icon" />
            <span>Delivery & Warranty</span>
          </Link>
          <Link
            to="/returns"
            className={`nav-item ${isActive("/returns") ? "active" : ""}`}
          >
            <CornerDownLeft className="w-5 h-5 nav-icon" />
            <span>Returns</span>
          </Link>
          <Link
            to="/return-policy"
            className={`nav-item ${isActive("/return-policy") ? "active" : ""}`}
          >
            <CornerDownLeft className="w-5 h-5 nav-icon" />
            <span>Return Policy</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button onClick={logout} className="logout-button">
            <i className="logout-icon"></i>
            Logout
          </button>
        </div>
      </div>
    </>
  )
}

export default Sidebar
