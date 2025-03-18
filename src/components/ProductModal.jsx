import { useState } from "react";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db } from "../../firebase";
import { X } from "lucide-react";

const ProductModal = ({ product, onClose, refresh }) => {
    const [form, setForm] = useState({
        name: product?.name || "",
        category: product?.category || "",
        image: product?.image || "",
        images: product?.images?.join(", ") || "",
        currentPrice: product?.currentPrice || "",
        originalPrice: product?.originalPrice || "",
        discount: product?.discount || "",
        stock: product?.stock || "",

    });

    const [imageFile, setImageFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) setImageFile(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (Object.values(form).some((field) => !field)) {
            return alert("All fields are required");
        }

        setUploading(true);
        let imageUrl = form.image;

        if (imageFile) {
            try {
                const storage = getStorage();
                const storageRef = ref(storage, `products/${imageFile.name}`);
                await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(storageRef);
            } catch (error) {
                console.error("Image upload failed:", error);
                setUploading(false);
                return;
            }
        }

        const productData = {
            ...form,
            image: imageUrl,
            images: form.images.split(", ").map((img) => img.trim()),
            currentPrice: Number(form.currentPrice),
            originalPrice: Number(form.originalPrice),
            discount: Number(form.discount),
            stock: Number(form.stock),

        };

        try {
            product
                ? await updateDoc(doc(db, "products", product.id), productData)
                : await addDoc(collection(db, "products"), productData);
            refresh();
            onClose();
        } catch (error) {
            console.error("Error saving product:", error);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-50 ">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-[600px] relative transform">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 transition">
                    <X size={24} />
                </button>
                <h2 className="text-2xl font-semibold mb-6 text-center">{product ? "Edit Product" : "Add Product"}</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                    <input type="text" name="name" placeholder="Product Name" className="col-span-2 p-3 border rounded-lg text-lg" value={form.name} onChange={handleChange} />
                    <input type="text" name="category" placeholder="Category" className="p-3 border rounded-lg text-lg" value={form.category} onChange={handleChange} />
                    <input type="number" name="stock" placeholder="Stock" className="p-3 border rounded-lg text-lg" value={form.stock} onChange={handleChange} />
                    <input type="number" name="currentPrice" placeholder="Current Price" className="p-3 border rounded-lg text-lg" value={form.currentPrice} onChange={handleChange} />
                    <input type="number" name="originalPrice" placeholder="Original Price" className="p-3 border rounded-lg text-lg" value={form.originalPrice} onChange={handleChange} />
                    <input type="number" name="discount" placeholder="Discount %" className="p-3 border rounded-lg text-lg" value={form.discount} onChange={handleChange} />


                    {/* Image Upload */}
                    <div className="col-span-2">
                        <label className="block text-gray-700 text-lg font-semibold mb-2">Product Image</label>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="w-full p-3 border rounded-lg text-lg" />
                        {form.image && !imageFile && (
                            <img src={form.image} alt="Current" className="mt-3 w-24 h-24 object-cover rounded-lg border" />
                        )}
                    </div>

                    {/* Image URLs */}
                    <textarea
                        name="images"
                        placeholder="Image URLs (comma separated)"
                        className="col-span-2 p-3 border rounded-lg text-lg"
                        value={form.images}
                        onChange={handleChange}
                    />

                    {/* Buttons */}
                    <div className="col-span-2 flex justify-end space-x-4 mt-4">
                        <button type="button" className="px-5 py-3 text-lg text-gray-600 hover:text-gray-800 transition" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="px-6 py-3 bg-blue-600 text-white text-lg rounded-lg hover:bg-blue-700 transition" disabled={uploading}>
                            {uploading ? "Uploading..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductModal;
