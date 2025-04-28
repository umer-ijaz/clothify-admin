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
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { v4 as uuidv4 } from "uuid";

const productsCollection = collection(db, "products");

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
  const docRef = doc(db, "products", id);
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

// Fetch reviews for a specific product
export const getProductReviews = async (productId) => {
  try {
    const reviewsRef = collection(db, `products/${productId}/reviews`);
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
  const imagePromises = [];

  if (productData.image instanceof File) {
    imagePromises.push(
      uploadProductImage(productData.image).then((url) => {
        productData.image = url;
      })
    );
  }

  if (productData.images && productData.images.length > 0) {
    const imageUploadPromises = productData.images.map(async (image) => {
      if (image instanceof File) {
        const url = await uploadProductImage(image);
        return url;
      }
      return image;
    });

    imagePromises.push(
      Promise.all(imageUploadPromises).then((urls) => {
        productData.images = urls;
      })
    );
  }

  await Promise.all(imagePromises);

  const docRef = await addDoc(productsCollection, {
    ...productData,
    createdAt: new Date(),
  });

  return docRef.id;
};

// Update a product
export const updateProduct = async (id, productData) => {
  const docRef = doc(db, "products", id);

  const imagePromises = [];

  if (productData.image instanceof File) {
    imagePromises.push(
      uploadProductImage(productData.image).then((url) => {
        productData.image = url;
      })
    );
  }

  if (productData.images && productData.images.length > 0) {
    const imageUploadPromises = productData.images.map(async (image) => {
      if (image instanceof File) {
        const url = await uploadProductImage(image);
        return url;
      }
      return image;
    });

    imagePromises.push(
      Promise.all(imageUploadPromises).then((urls) => {
        productData.images = urls;
      })
    );
  }

  await Promise.all(imagePromises);

  await updateDoc(docRef, {
    ...productData,
    updatedAt: new Date(),
  });

  return id;
};

// Delete a product
export const deleteProduct = async (id) => {
  const product = await getProduct(id);

  if (
    product.image &&
    product.image.startsWith("https://firebasestorage.googleapis.com")
  ) {
    try {
      const imageRef = ref(storage, product.image);
      await deleteObject(imageRef);
    } catch (error) {
      console.error("Error deleting main image:", error);
    }
  }

  if (product.images && product.images.length > 0) {
    const deletePromises = product.images.map(async (imageUrl) => {
      if (imageUrl.startsWith("https://firebasestorage.googleapis.com")) {
        try {
          const imageRef = ref(storage, imageUrl);
          await deleteObject(imageRef);
        } catch (error) {
          console.error("Error deleting image:", error);
        }
      }
    });

    await Promise.all(deletePromises);
  }

  await deleteDoc(doc(db, "products", id));

  return id;
};
