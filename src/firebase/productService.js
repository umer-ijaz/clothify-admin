import { db, storage } from "./config";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  runTransaction,
  setDoc,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
 
const productsCollection = collection(db, "v_products");

// Get all products
export const getProducts = async () => {
  const productsQuery = query(productsCollection, orderBy("name"));
  const snapshot = await getDocs(productsQuery);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const getCategories = async (id) => {
  const docRef = doc(db, "categories", id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return {
      id: docSnap.id,
      ...docSnap.data(),
    };
  } else {
    throw new Error("Product not found");
  }
};

// Get a single product
export const getProduct = async (id) => {
  try {
    const docRef = doc(db, "v_products", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id, // This will be the productId
        ...docSnap.data(),
      };
    } else {
      // If not found by ID, try to find by productId field
      // This is useful for backwards compatibility
      try {
        const product = await getProductByCustomId(id);
        return product;
      } catch (error) {
        throw new Error("Product not found");
      }
    }
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    throw error;
  }
};

// Fetch reviews for a specific product
export const getProductReviews = async (productId) => {
  try {
    const reviewsRef = collection(db, `v_products/${productId}/reviews`);
    const q = query(reviewsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const reviews = [];
    querySnapshot.forEach((doc) => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    return reviews;
  } catch (error) {
    console.error(`Error fetching reviews for product ${productId}:`, error);
    return [];
  }
};

// Upload an image to Firebase Storage
export const uploadProductImage = async (file) => {
  const fileExtension = file.name.split(".").pop();
  const fileName = `${uuidv4()}.${fileExtension}`;
  const storageRef = ref(storage, `products/${fileName}`);

  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);

  return downloadURL;
};

// Add a new product
export const addProduct = async (productData) => {
  try {
    // Handle image uploads first
    let imageUrl = productData.image;

    // If productData.image is a File object, upload it first
    if (productData.image instanceof File) {
      imageUrl = await uploadProductImage(productData.image);
    }

    // Handle additional images (if any)
    let additionalImages = [];
    if (productData.images && productData.images.length > 0) {
      const imagePromises = productData.images.map(async (image) => {
        if (image instanceof File) {
          return await uploadProductImage(image);
        }
        return image; // If it's already a URL string, keep it as is
      });

      additionalImages = await Promise.all(imagePromises);
    }

    // Generate productId if not provided
    if (!productData.productId) {
      const cleanName = productData.name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");

      const namePrefix = cleanName || "product";
      const randomNum = Math.floor(10000 + Math.random() * 10000);
      productData.productId = `${namePrefix}-${randomNum}`;
    }

    // Create the cleaned product data without File objects
    const cleanedProductData = {
      ...productData,
      image: imageUrl,
      images: additionalImages,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add to Firestore using productId as document ID
    const productRef = doc(db, "v_products", productData.productId);
    await setDoc(productRef, cleanedProductData);

    return {
      id: productData.productId, // Return the productId as the document id
      ...cleanedProductData,
    };
  } catch (error) {
    console.error("Error adding product:", error);
    throw error;
  }
};

// Update a product
export const updateProduct = async (id, productData) => {
  try {
    // Because we're now using productId as the document ID,
    // id should be the productId. But it could be the old firebase ID
    // if we're updating an old product.
    let productRef;

    // Check if the id is the same as productId or we need to determine the correct doc reference
    if (id === productData.productId) {
      productRef = doc(db, "v_products", id);
    } else {
      // If we're dealing with old data with firebase-generated IDs
      productRef = doc(db, "v_products", id);

      // You could migrate old products to use productId as doc ID here if needed
      // But that's a more complex operation that would need careful handling
    }

    // Process images if they are File objects
    if (productData.image instanceof File) {
      const imageUrl = await uploadProductImage(productData.image);
      productData.image = imageUrl;
    }

    if (productData.images && productData.images.length) {
      const imagePromises = productData.images.map(async (image) => {
        if (image instanceof File) {
          return await uploadProductImage(image);
        }
        return image; // If it's already a URL, keep it
      });

      productData.images = await Promise.all(imagePromises);
    }

    // Add updatedAt timestamp
    await updateDoc(productRef, {
      ...productData,
      updatedAt: new Date().toISOString(),
    });

    return {
      id, // Return the id that was passed in
      ...productData,
    };
  } catch (error) {
    console.error(`Error updating product ${id}:`, error);
    throw error;
  }
};

// Delete a product
export const deleteProduct = async (id) => {
  try {
    // Get the product to delete its images
    const product = await getProduct(id);

    // Delete main image if exists
    if (product.image) {
      try {
        const imageRef = ref(storage, product.image);
        await deleteObject(imageRef);
      } catch (imageError) {
        console.error("Error deleting main image:", imageError);
        // Continue with deletion even if image deletion fails
      }
    }

    // Delete additional images if exist
    if (product.images && product.images.length) {
      for (const imageUrl of product.images) {
        try {
          const imageRef = ref(storage, imageUrl);
          await deleteObject(imageRef);
        } catch (imageError) {
          console.error("Error deleting additional image:", imageError);
          // Continue with deletion even if image deletion fails
        }
      }
    }

    // Delete the product document (now using productId as document ID)
    await deleteDoc(doc(db, "v_products", id));

    return id;
  } catch (error) {
    console.error(`Error deleting product ${id}:`, error);
    throw error;
  }
}

/**
 * Deducts stock for a given product.
 * @param {string} productId The ID of the product.
 * @param {number} quantityToDeduct The quantity to deduct.
 * @param {boolean} isFlashSale Whether the product is a flash sale item.
 * @returns {Promise<void>}
 */
export const deductProductStock = async (productId, quantityToDeduct, isFlashSale = false) => {
  const productCollectionName = isFlashSale ? "v_flashSaleItems" : "v_products";
  const productRef = doc(db, productCollectionName, productId);

  console.log(`Attempting to deduct stock for productId: ${productId} from collection: ${productCollectionName}, quantity: ${quantityToDeduct}`);

  try {
    await runTransaction(db, async (transaction) => {
      const productDoc = await transaction.get(productRef);
      if (!productDoc.exists()) {
        console.error(`Product ${productId} not found in ${productCollectionName}`);
        throw new Error(`Product ${productId} not found in ${productCollectionName}`);
      }

      const productData = productDoc.data();
      const currentStock = productData.stock;

      if (typeof currentStock !== 'number') {
        console.error(`Stock for product ${productId} in ${productCollectionName} is not a number:`, currentStock);
        throw new Error(`Stock for product ${productId} is not a number.`);
      }
      
      if (currentStock < quantityToDeduct) {
        console.warn(`Stock for ${productId} (${currentStock}) in ${productCollectionName} is less than quantity to deduct (${quantityToDeduct}). Stock will be set to 0 or go negative if not capped.`);
      }

      const newStock = Math.max(0, currentStock - quantityToDeduct); 
      transaction.update(productRef, { stock: newStock, updatedAt: new Date().toISOString() });
      console.log(`Stock for product ${productId} in ${productCollectionName} updated from ${currentStock} to ${newStock}.`);
    });
  } catch (error) {
    console.error(`Failed to deduct stock for product ${productId} in ${productCollectionName}:`, error);
    throw error; 
  }
};

/**
 * Processes stock deduction for all items in an order.
 * @param {string} orderId The ID of the order.
 * // Assuming order items have productId, quantity, and an indicator for flashSale
 * @param {Array<Object>} orderItems Array of items in the order. 
 *                                   Example item: { productId: 'xyz', quantity: 1, isFlashSale: false }
 * @returns {Promise<void>}
 */
export const processStockDeductionForOrder = async (orderItems) => {
  if (!orderItems || orderItems.length === 0) {
    console.log("No items in order to deduct stock.");
    return;
  }
  console.log("processStockDeductionForOrder received items:", JSON.stringify(orderItems, null, 2));

  const stockDeductionPromises = orderItems.map(item => {
    if (!item.productId || typeof item.quantity !== 'number') { // Ensure quantity is a number
      console.error("Order item is missing productId or has invalid quantity:", JSON.stringify(item, null, 2));
      return Promise.resolve(); // Skip this item
    }

    // Critical: Determine if the item is a flash sale item.
    // This relies on 'item.isFlashSale' being present and boolean.
    const isFlash = typeof item.isFlashSale === 'boolean' ? item.isFlashSale : false; 
    
    console.log(`Deducting stock for item: ${item.productId}, quantity: ${item.quantity}, isFlashSale: ${isFlash} (original item.isFlashSale: ${item.isFlashSale})`);
    return deductProductStock(item.productId, item.quantity, isFlash);
  });

  try {
    await Promise.all(stockDeductionPromises);
    console.log("Stock deduction processed successfully for order items.");
  } catch (error) {
    console.error("Error during stock deduction for one or more items:", error);
    // Decide if you want to throw an error here to indicate partial failure
  }
};
