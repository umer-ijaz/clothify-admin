import { useState, useEffect } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";
import ProductModal from "../components/ProductModal";
import { Trash2, Edit, Download } from "lucide-react";
import { exportToExcel } from "../utils/exportToExcel";

const Products = () => {
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    const fetchProducts = async () => {
        // Use the correct v_products collection instead of old products collection
        const querySnapshot = await getDocs(collection(db, "v_products"));
        setProducts(querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleOpenModal = (product = null) => {
        setSelectedProduct(product);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedProduct(null);
        setModalOpen(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            // Use the correct v_products collection
            await deleteDoc(doc(db, "v_products", id));
            fetchProducts();
        }
    };

    const handleExport = async () => {
        const rows = products.map((p) => ({
            ID: p.id,
            Name: p.name,
            Category: p.category,
            "Current Price": p.currentPrice,
            "Original Price": p.originalPrice,
            Discount: p.discount,
            Stock: p.stock,
            Rating: p.rating,
          }))
    await exportToExcel(rows, `products_${new Date().toISOString().slice(0,10)}`, {
            sheetName: 'Products',
            columnWidths: [28, 30, 22, 16, 16, 10, 10, 10]
        })
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Products</h1>
                <div className="flex gap-2">
                    <button className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg shadow hover:bg-gray-200 transition flex items-center" onClick={handleExport}>
                        <Download size={16} className="mr-2"/> Export Excel
                    </button>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-700 transition" onClick={() => handleOpenModal()}>
                        + Add Product
                    </button>
                </div>
            </div>

            <div className="mt-6 overflow-x-auto rounded-lg shadow-lg">
                <table className="w-full bg-white shadow-md rounded-lg overflow-hidden">
                    <thead>
                        <tr className="bg-gray-100 text-gray-700 uppercase text-sm">
                            {["Image", "Name", "Category", "Current Price", "Original Price", "Discount", "Stock", "Rating", "Actions"].map((header) => (
                                <th key={header} className="px-4 py-3 text-left">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product, index) => (
                            <tr key={product.id} className={`border-b transition hover:bg-gray-50 ${index % 2 === 0 ? "bg-gray-50" : "bg-white"}`}>
                                <td className="px-4 py-3">
                                    <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-md shadow" />
                                </td>
                                <td className="px-4 py-3">{product.name}</td>
                                <td className="px-4 py-3">{product.category}</td>
                                <td className="px-4 py-3">${product.currentPrice}</td>
                                <td className="px-4 py-3">${product.originalPrice}</td>
                                <td className="px-4 py-3">{product.discount}%</td>
                                <td className="px-4 py-3">{product.stock}</td>
                                <td className="px-4 py-3">{product.rating} ⭐</td>
                                <td className="px-4 py-3 flex space-x-2">
                                    <button className="text-yellow-500 hover:text-yellow-700 transition" onClick={() => handleOpenModal(product)}>
                                        <Edit size={18} />
                                    </button>
                                    <button className="text-red-500 hover:text-red-700 transition" onClick={() => handleDelete(product.id)}>
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {modalOpen && <ProductModal product={selectedProduct} onClose={handleCloseModal} refresh={fetchProducts} />}
        </div>
    );
};

export default Products;
