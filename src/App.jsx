"use client";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import ProductForm from "./components/ProductForm";
import ProductList from "./components/ProductList";
import FlashsaleForm from "./components/FlashsaleForm";
import FlashsaleList from "./components/FlashsaleList";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Carousel from "./pages/Carousel";
import OrdersPage from "./pages/Orders";
import "./App.css";
import TaxManagement from "./pages/TaxManagement";
import ServicePage from "./pages/Services";
import AboutUs from "./pages/AboutUs";
import Categories from "./pages/Categories";
import ProductDetailPage from "./pages/ProductDetailPage"; // Import the new page component
import HomeServiceManagement from "./pages/homeService";
import HomeServiceList from "./components/HomeServiceList";
import HomeServiceEdit from "./components/HomeServiceEdit";
import HomeServiceForm from "./components/HomeServiceForm";
import FooterInfo from "./pages/FooterInfo";
import DeliveryWarrantySettings from "./components/DeliveryWarrantySettings"; // Import the new component
import ReturnsPage from "./pages/ReturnsPage"; // Import the new page
import ReturnPolicyPage from "./pages/ReturnPolicyPage"; // Import the new page
import { CornerDownLeft } from "lucide-react"; // Import icon if needed for sidebar
import { TaxProvider } from "./contexts/TaxContext";
import { DeliveryProvider } from "./contexts/DeliveryContext";
import { ExpressDeliveryProvider } from "./contexts/ExpressDeliveryContext";
import DeliveryPriceManagement from "./pages/DeliveryPriceManagement";
import Impression from "./pages/impression";
import ExpressDeliveryManagement from "./pages/ExpressDeliveryManagement";
import Announcement from "./pages/announcements"
import PromoPage from "./pages/promoCodes";

function App() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <TaxProvider>
        <DeliveryProvider>
          <ExpressDeliveryProvider>
            <div className="min-h-screen bg-gray-50">
              {currentUser ? (
                <div className="flex">
                  <Sidebar />
                  <div className="flex flex-col flex-1">
                    <Header />
                    <main className="flex-1 p-6">
                      <Routes>
                        <Route
                          path="/tax"
                          element={
                            currentUser ? <TaxManagement /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/login"
                          element={currentUser ? <Navigate to="/" /> : <Login />}
                        />
                        <Route
                          path="/"
                          element={
                            currentUser ? <Dashboard /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/promopage"
                          element={
                            currentUser ? <PromoPage /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/products"
                          element={
                            currentUser ? <ProductList /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/footer"
                          element={
                            currentUser ? <FooterInfo /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/impression"
                          element={
                            currentUser ? <Impression /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/products/add"
                          element={
                            currentUser ? <ProductForm /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/products/edit/:id"
                          element={
                            currentUser ? <ProductForm /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/products/:id"
                          element={
                            currentUser ? (
                              <ProductDetailPage isFlashSale={false} />
                            ) : (
                              <Navigate to="/login" />
                            )
                          }
                        />
                        <Route
                          path="/carousel"
                          element={
                            currentUser ? <Carousel /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/announcement"
                          element={
                            currentUser ? <Announcement /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/order"
                          element={
                            currentUser ? <OrdersPage /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/aboutus"
                          element={
                            currentUser ? <AboutUs /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/services"
                          element={
                            currentUser ? <ServicePage /> : <Navigate to="/services" />
                          }
                        />
                        <Route
                          path="/flashsale"
                          element={
                            currentUser ? <FlashsaleList /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/homeService"
                          element={
                            currentUser ? <HomeServiceManagement /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/categories"
                          element={
                            currentUser ? <Categories /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/flashsale/add"
                          element={
                            currentUser ? <FlashsaleForm /> : <Navigate to="/login" />
                          }
                        />
                        <Route path="/home-services" element={<HomeServiceManagement />} />
                        <Route path="/home-service/add" element={<HomeServiceForm />} />
                        <Route path="/home-service/list" element={<HomeServiceList />} />
                        <Route path="/home-service/edit/:id" element={<HomeServiceEdit />} />
                        <Route
                          path="/flashsale/edit/:id"
                          element={
                            currentUser ? <FlashsaleForm /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/flashsale/:id"
                          element={
                            currentUser ? (
                              <ProductDetailPage isFlashSale={true} />
                            ) : (
                              <Navigate to="/login" />
                            )
                          }
                        />
                        <Route
                          path="/delivery-warranty"
                          element={
                            currentUser ? <DeliveryWarrantySettings /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/returns"
                          element={
                            currentUser ? <ReturnsPage /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/return-policy"
                          element={
                            currentUser ? <ReturnPolicyPage /> : <Navigate to="/login" />
                          }
                        />
                        {/* Add the new route */}
                        <Route
                          path="/delivery-price"
                          element={
                            currentUser ? <DeliveryPriceManagement /> : <Navigate to="/login" />
                          }
                        />
                        <Route
                          path="/express-delivery"
                          element={
                            currentUser ? <ExpressDeliveryManagement /> : <Navigate to="/login" />
                          }
                        />
                      </Routes>
                    </main>
                  </div>
                </div>
              ) : (
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
              )}
            </div>
          </ExpressDeliveryProvider>
        </DeliveryProvider>
      </TaxProvider>
    </Router>
  );
}

export default App;
