import { useState } from "react";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db } from "../../firebase";
import { X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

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
    const [additionalImageFiles, setAdditionalImageFiles] = useState([]);
    const [uploading, setUploading] = useState(false);

    // Validation error state
    const [error, setError] = useState("");

    // Helper function to upload image to Firebase Storage
    const uploadImageToFirebase = async (file) => {
        const fileExtension = file.name.split(".").pop();
        const fileName = `${uuidv4()}.${fileExtension}`;
        const storage = getStorage();
        const storageRef = ref(storage, `products/${fileName}`);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        return downloadURL;
    };

    // Auto-discount logic
    const handleChange = (e) => {
        const { name, value } = e.target;
        let updatedForm = { ...form, [name]: value };

        // Auto-update discount when price changes
        if (name === "currentPrice" || name === "originalPrice") {
            const current = parseFloat(name === "currentPrice" ? value : updatedForm.currentPrice);
            const original = parseFloat(name === "originalPrice" ? value : updatedForm.originalPrice);
            if (original > 0 && current >= 0 && current < original) {
                updatedForm.discount = (((original - current) / original) * 100).toFixed(2);
                setError("");
            } else if (current >= original && original > 0) {
                setError("Current price must be lower than original price.");
                updatedForm.discount = "";
            } else {
                updatedForm.discount = "";
                setError("");
            }
        }

        // Auto-update currentPrice when discount changes
        if (name === "discount") {
            const original = parseFloat(updatedForm.originalPrice);
            const discount = parseFloat(value);
            if (original > 0 && discount >= 0 && discount <= 100) {
                updatedForm.currentPrice = (original * (1 - discount / 100)).toFixed(2);
                setError("");
            } else if (discount > 100) {
                setError("Discount cannot be more than 100%");
            } else {
                setError("");
            }
        }

        setForm(updatedForm);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) setImageFile(file);
    };

    const handleAdditionalImagesChange = (e) => {
        const files = Array.from(e.target.files);
        setAdditionalImageFiles(files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Validation: All fields required
        if (Object.values(form).some((field) => !field)) {
            setError("All fields are required");
            return;
        }
        // Validation: currentPrice < originalPrice
        if (parseFloat(form.currentPrice) >= parseFloat(form.originalPrice)) {
            setError("Current price must be lower than original price.");
            return;
        }
        setError("");
        setUploading(true);

        try {
            let imageUrl = form.image;

            // Upload main image if new file is selected
            if (imageFile) {
                imageUrl = await uploadImageToFirebase(imageFile);
            }

            // Handle additional images
            let additionalImageUrls = [];
            
            // If new additional image files are selected, upload them
            if (additionalImageFiles.length > 0) {
                const uploadPromises = additionalImageFiles.map(file => uploadImageToFirebase(file));
                additionalImageUrls = await Promise.all(uploadPromises);
            } else if (form.images) {
                // If no new files, use existing URLs (split comma-separated string)
                additionalImageUrls = form.images.split(", ")
                    .map(img => img.trim())
                    .filter(img => img && !img.startsWith('blob:')); // Filter out blob URLs
            }

            const productData = {
                ...form,
                image: imageUrl,
                images: additionalImageUrls,
                currentPrice: Number(form.currentPrice),
                originalPrice: Number(form.originalPrice),
                discount: Number(form.discount),
                stock: Number(form.stock),
            };

            if (product) {
                await updateDoc(doc(db, "v_products", product.id), productData);
            } else {
                await addDoc(collection(db, "v_products"), productData);
            }
            
            refresh();
            onClose();
        } catch (error) {
            console.error("Error saving product:", error);
            setError("Failed to save product. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md ">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-[600px] relative transform">
                <button onClick={onClose} className="absolute text-gray-600 transition top-4 right-4 hover:text-gray-800">
                    <X size={24} />
                </button>
                <h2 className="mb-6 text-2xl font-semibold text-center">{product ? "Edit Product" : "Add Product"}</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                    <input type="text" name="name" placeholder="Product Name" className="col-span-2 p-3 text-lg border rounded-lg" value={form.name} onChange={handleChange} />
                    <input type="text" name="category" placeholder="Category" className="p-3 text-lg border rounded-lg" value={form.category} onChange={handleChange} />
                    <input type="number" name="stock" placeholder="Stock" className="p-3 text-lg border rounded-lg" value={form.stock} onChange={handleChange} />
                    <input type="number" name="currentPrice" placeholder="Current Price" className="p-3 text-lg border rounded-lg" value={form.currentPrice} onChange={handleChange} />
                    <input type="number" name="originalPrice" placeholder="Original Price" className="p-3 text-lg border rounded-lg" value={form.originalPrice} onChange={handleChange} />
                    <input type="number" name="discount" placeholder="Discount %" className="p-3 text-lg border rounded-lg" value={form.discount} onChange={handleChange} />

                    {/* Error Message */}
                    {error && (
                        <div className="col-span-2 text-center text-red-600">{error}</div>
                    )}

                    {/* Main Image Upload */}
                    <div className="col-span-2">
                        <label className="block mb-2 text-lg font-semibold text-gray-700">Main Product Image</label>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="w-full p-3 text-lg border rounded-lg" />
                        {form.image && !imageFile && (
                            <img src={form.image} alt="Current" className="object-cover w-24 h-24 mt-3 border rounded-lg" />
                        )}
                    </div>

                    {/* Additional Images Upload */}
                    <div className="col-span-2">
                        <label className="block mb-2 text-lg font-semibold text-gray-700">Additional Images</label>
                        <input 
                            type="file" 
                            accept="image/*" 
                            multiple 
                            onChange={handleAdditionalImagesChange} 
                            className="w-full p-3 text-lg border rounded-lg" 
                        />
                        <p className="mt-1 text-sm text-gray-500">
                            {additionalImageFiles.length > 0 ? `${additionalImageFiles.length} file(s) selected` : "Select multiple images"}
                        </p>
                    </div>

                    {/* Image URLs Textarea (for manual entry) */}
                    <textarea
                        name="images"
                        placeholder="Or enter image URLs (comma separated)"
                        className="col-span-2 p-3 text-lg border rounded-lg white-space: pre-wrap"
                        value={form.images}
                        onChange={handleChange}
                    />

                    {/* Buttons */}
                    <div className="flex justify-end col-span-2 mt-4 space-x-4">
                        <button type="button" className="px-5 py-3 text-lg text-gray-600 transition hover:text-gray-800" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="px-6 py-3 text-lg text-white transition bg-blue-600 rounded-lg hover:bg-blue-700" disabled={uploading}>
                            {uploading ? "Uploading..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductModal;
