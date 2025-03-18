import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Products from "./pages/Products";
// import Orders from "./pages/Orders";
// import AdminControls from "./pages/AdminControls";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/products" element={<Products />} />
          {/* <Route path="/orders" element={<Orders />} />
          <Route path="/admin" element={<AdminControls />} /> */}
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
