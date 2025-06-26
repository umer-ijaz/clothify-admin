import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { doc, setDoc, collection, getDocs, deleteDoc ,addDoc , updateDoc} from "firebase/firestore";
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
export const saveCarouselImageData = async (id, url, title) => {
  const docRef = doc(db, "carousel", id);
  await setDoc(docRef, {
    url,
    createdAt: new Date().toISOString(),
    title,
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

export const getCarouselTitle = async () => {
  try {
    const carouselTitleCollection = collection(db, "carouseltitle")
    const snapshot = await getDocs(carouselTitleCollection)

    if (snapshot.empty) {
      return null
    }

    // Return the first document (there should only be one)
    const doc = snapshot.docs[0]
    return {
      id: doc.id,
      title: doc.data().title || "",
      subtitle: doc.data().subtitle || "",
    }
  } catch (error) {
    console.error("Error fetching carousel title:", error)
    throw error
  }
}

// Save new carousel title to Firestore
export const saveCarouselTitle = async (title, subtitle) => {
  try {
    // First check if a title already exists
    const existingTitle = await getCarouselTitle()

    if (existingTitle) {
      // Update existing title instead of creating a new one
      return await updateCarouselTitle(existingTitle.id, title, subtitle)
    }

    // Create new title document
    const docRef = await addDoc(collection(db, "carouseltitle"), {
      title,
      subtitle,
      createdAt: new Date(),
    })

    return {
      id: docRef.id,
      title,
      subtitle,
    }
  } catch (error) {
    console.error("Error saving carousel title:", error)
    throw error
  }
}

// Update existing carousel title in Firestore
export const updateCarouselTitle = async (id, title, subtitle)=> {
  try {
    const docRef = doc(db, "carouseltitle", id)
    await updateDoc(docRef, {
      title,
      subtitle,
      updatedAt: new Date(),
    })

    return {
      id,
      title,
      subtitle,
    }
  } catch (error) {
    console.error("Error updating carousel title:", error)
    throw error
  }
}
