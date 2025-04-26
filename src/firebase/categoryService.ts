import { collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "./config";

export interface Category {
  id: string;
  data: {
    title: string;
    href: string;
    description: string;
  };
}

// Get all categories
export const getCategories = async (): Promise<Category[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, "categories"));
    const categories: Category[] = [];
    
    querySnapshot.forEach((doc) => {
      categories.push({
        id: doc.id,
        data: doc.data() as { title: string; href: string; description: string }
      });
    });
    
    return categories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
};

// Get a single category
export const getCategory = async (id: string): Promise<Category | null> => {
  try {
    const docRef = doc(db, "categories", id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        data: docSnap.data() as { title: string; href: string; description: string }
      };
    }
    
    return null;
  } catch (error) {
    console.error("Error fetching category:", error);
    return null;
  }
};

// Add a new category
export const addCategory = async (data: { title: string; href: string; description: string }) => {
  try {
    return await addDoc(collection(db, "categories"), data);
  } catch (error) {
    console.error("Error adding category:", error);
    throw error;
  }
};

// Update a category
export const updateCategory = async (id: string, data: { title: string; href: string; description: string }) => {
  try {
    const docRef = doc(db, "categories", id);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
};

// Delete a category
export const deleteCategory = async (id: string) => {
  try {
    await deleteDoc(doc(db, "categories", id));
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
};