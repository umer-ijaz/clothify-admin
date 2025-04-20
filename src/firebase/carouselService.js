import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { doc, setDoc, collection, getDocs, deleteDoc } from "firebase/firestore";
import { storage, db } from "./config";
import { v4 as uuidv4 } from "uuid";

// Upload an image to Firebase Storage and return the download URL
export const uploadCarouselImage = async (file) => {
  const fileExtension = file.name.split(".").pop();
  const fileName = `${uuidv4()}.${fileExtension}`;
  const storageRef = ref(storage, `carousel/${fileName}`);

  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);

  return downloadURL;
};

// Delete an image from Firebase Storage using its path (e.g., 'carousel/your-file.png')
export const deleteCarouselImage = async (filePath) => {
  const fileRef = ref(storage, filePath);
  await deleteObject(fileRef);
};

// Save carousel image metadata (URL and timestamp) to Firestore
export const saveCarouselImageData = async (id, url) => {
  const docRef = doc(db, "carousel", id);
  await setDoc(docRef, {
    url,
    createdAt: new Date().toISOString(),
  });
};

// Get all carousel images from Firestore
export const getCarouselImages = async () => {
  try {
    const carouselCollection = collection(db, "carousel");
    const snapshot = await getDocs(carouselCollection);
    const images = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    return images;
  } catch (error) {
    console.error("Error fetching carousel images:", error);
    throw error;
  }
};

// Delete carousel image metadata from Firestore
export const deleteCarouselImageData = async (id) => {
  try {
    const docRef = doc(db, "carousel", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting carousel image data from Firestore:", error);
    throw error;
  }
};
