"use client";

import type React from "react";

import { useState, useEffect } from "react";
import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import {
  Edit,
  Trash2,
  Tag,
  Save,
  X,
  FolderPlus,
  Plus,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

interface Subcategory {
  id: string;
  title: string;
  href: string;
  description: string;
}

interface Category {
  id: string;
  data: {
    title: string;
    href: string;
    description: string;
    subcategories: Subcategory[];
  };
}

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    href: "",
    description: "",
    subcategories: [] as Subcategory[],
  });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );

  // Subcategory form state
  const [subcategoryForm, setSubcategoryForm] = useState({
    title: "",
    href: "",
    description: "",
  });
  const [editingSubcategoryIndex, setEditingSubcategoryIndex] = useState<
    number | null
  >(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "categories"));
      const categoriesList: Category[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        categoriesList.push({
          id: doc.id,
          data: {
            title: data.title || "",
            href: data.href || "",
            description: data.description || "",
            subcategories: data.subcategories || [],
          },
        });
      });
      setCategories(categoriesList);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (
      name === "title" &&
      (!isEditing ||
        formData.href === "" ||
        formData.href ===
          `/category/${editingCategory?.data.title.toLowerCase()}`)
    ) {
      setFormData({
        ...formData,
        [name]: value,
        href: `/category/${value.toLowerCase()}`,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubcategoryInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (
      name === "title" &&
      (subcategoryForm.href === "" ||
        subcategoryForm.href ===
          `/category/${formData.title.toLowerCase()}/${subcategoryForm.title.toLowerCase()}`)
    ) {
      setSubcategoryForm({
        ...subcategoryForm,
        [name]: value,
        href: `/category/${formData.title.toLowerCase()}/${value.toLowerCase()}`,
      });
    } else {
      setSubcategoryForm({
        ...subcategoryForm,
        [name]: value,
      });
    }
  };

  const addSubcategory = () => {
    if (!subcategoryForm.title.trim()) return;

    const newSubcategory: Subcategory = {
      id: Date.now().toString(),
      title: subcategoryForm.title,
      href:
        subcategoryForm.href ||
        `/category/${formData.title.toLowerCase()}/${subcategoryForm.title.toLowerCase()}`,
      description: subcategoryForm.description,
    };

    if (editingSubcategoryIndex !== null) {
      // Update existing subcategory
      const updatedSubcategories = [...formData.subcategories];
      updatedSubcategories[editingSubcategoryIndex] = newSubcategory;
      setFormData({
        ...formData,
        subcategories: updatedSubcategories,
      });
      setEditingSubcategoryIndex(null);
    } else {
      // Add new subcategory
      setFormData({
        ...formData,
        subcategories: [...formData.subcategories, newSubcategory],
      });
    }

    setSubcategoryForm({
      title: "",
      href: "",
      description: "",
    });
  };

  const editSubcategory = (index: number) => {
    const subcategory = formData.subcategories[index];
    setSubcategoryForm({
      title: subcategory.title,
      href: subcategory.href,
      description: subcategory.description,
    });
    setEditingSubcategoryIndex(index);
  };

  const removeSubcategory = (index: number) => {
    const updatedSubcategories = formData.subcategories.filter(
      (_, i) => i !== index
    );
    setFormData({
      ...formData,
      subcategories: updatedSubcategories,
    });
  };

  const cancelSubcategoryEdit = () => {
    setSubcategoryForm({
      title: "",
      href: "",
      description: "",
    });
    setEditingSubcategoryIndex(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const categoryData = {
        title: formData.title,
        href: formData.href,
        description: formData.description,
        subcategories: formData.subcategories,
      };

      if (isEditing && editingCategory) {
        await updateDoc(
          doc(db, "categories", editingCategory.id),
          categoryData
        );
      } else {
        await addDoc(collection(db, "categories"), categoryData);
      }

      resetForm();
      fetchCategories();
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const handleEdit = (category: Category) => {
    setIsEditing(true);
    setEditingCategory(category);
    setFormData({
      title: category.data.title,
      href: category.data.href,
      description: category.data.description,
      subcategories: category.data.subcategories || [],
    });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "categories", id));
      setCategories(categories.filter((category) => category.id !== id));
      setConfirmDelete(null);
    } catch (error) {
      console.error("Error deleting category:", error);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingCategory(null);
    setFormData({
      title: "",
      href: "",
      description: "",
      subcategories: [],
    });
    setSubcategoryForm({
      title: "",
      href: "",
      description: "",
    });
    setEditingSubcategoryIndex(null);
  };

  const toggleCategoryExpansion = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <Tag className="w-6 h-6 mr-2 text-blue-600" />
        <h1 className="text-2xl font-bold tracking-tight">
          Category Management
        </h1>
      </div>

      {/* Category Form */}
      <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center mb-4">
          {isEditing ? (
            <Edit className="w-5 h-5 mr-2 text-blue-600" />
          ) : (
            <FolderPlus className="w-5 h-5 mr-2 text-blue-600" />
          )}
          <h2 className="text-lg font-medium">
            {isEditing ? "Edit Category" : "Add New Category"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="title"
                className="block mb-1 text-sm font-medium text-gray-700"
              >
                Category Title*
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label
                htmlFor="href"
                className="block mb-1 text-sm font-medium text-gray-700"
              >
                URL Path*
              </label>
              <input
                type="text"
                id="href"
                name="href"
                value={formData.href}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="block mb-1 text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Subcategories Section */}
          <div className="pt-6 mt-6 border-t">
            <h3 className="flex items-center mb-4 font-medium text-gray-900 text-md">
              <Tag className="w-4 h-4 mr-2 text-blue-500" />
              Subcategories
            </h3>

            {/* Subcategory Form */}
            <div className="p-4 mb-4 rounded-lg bg-gray-50">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Subcategory Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={subcategoryForm.title}
                    onChange={handleSubcategoryInputChange}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter subcategory title"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    URL Path
                  </label>
                  <input
                    type="text"
                    name="href"
                    value={subcategoryForm.href}
                    onChange={handleSubcategoryInputChange}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Auto-generated from title"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={subcategoryForm.description}
                    onChange={handleSubcategoryInputChange}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Optional description"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-3 space-x-2">
                {editingSubcategoryIndex !== null && (
                  <button
                    type="button"
                    onClick={cancelSubcategoryEdit}
                    className="px-3 py-1 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    <X className="inline w-3 h-3 mr-1" />
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  onClick={addSubcategory}
                  className="px-3 py-1 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  <Plus className="inline w-3 h-3 mr-1" />
                  {editingSubcategoryIndex !== null ? "Update" : "Add"}{" "}
                  Subcategory
                </button>
              </div>
            </div>

            {/* Subcategories List */}
            {formData.subcategories.length > 0 && (
              <div className="space-y-2">
                {formData.subcategories.map((subcategory, index) => (
                  <div
                    key={subcategory.id}
                    className="flex items-center justify-between p-3 bg-white border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900">
                          {subcategory.title}
                        </span>
                        <span className="ml-2 font-mono text-xs text-gray-500">
                          {subcategory.href}
                        </span>
                      </div>
                      {subcategory.description && (
                        <p className="mt-1 text-sm text-gray-600">
                          {subcategory.description}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-1">
                      <button
                        type="button"
                        onClick={() => editSubcategory(index)}
                        className="p-1 text-gray-500 hover:text-blue-600"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSubcategory(index)}
                        className="p-1 text-gray-500 hover:text-red-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <X className="inline w-4 h-4 mr-2" />
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Save className="w-4 h-4 mr-2" />
              {isEditing ? "Update Category" : "Add Category"}
            </button>
          </div>
        </form>
      </div>

      {/* Categories List */}
      <div className="overflow-hidden bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="flex items-center text-lg font-medium">
            <Tag className="w-5 h-5 mr-2 text-blue-600" />
            All Categories
          </h2>
        </div>

        {loading ? (
          <div className="p-6 text-center">
            <div className="text-lg font-medium">Loading categories...</div>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="mb-4 text-lg text-gray-500">No categories found.</p>
            <p className="text-gray-500">
              Add your first category using the form above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {categories.map((category) => (
              <div key={category.id}>
                {/* Main Category Row */}
                <div className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1">
                      <button
                        onClick={() => toggleCategoryExpansion(category.id)}
                        className="p-1 mr-2 rounded hover:bg-gray-200"
                      >
                        {expandedCategories.has(category.id) ? (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-500" />
                        )}
                      </button>
                      <span className="inline-flex items-center justify-center w-8 h-8 mr-3 text-blue-500 bg-blue-100 rounded-full">
                        <Tag className="w-4 h-4" />
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center space-x-4">
                          <span className="font-medium text-gray-900">
                            {category.data.title}
                          </span>
                          <span className="font-mono text-sm text-gray-500">
                            {category.data.href}
                          </span>
                          {category.data.subcategories?.length > 0 && (
                            <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full">
                              {category.data.subcategories.length} subcategories
                            </span>
                          )}
                        </div>
                        {category.data.description && (
                          <p className="mt-1 text-sm text-gray-500">
                            {category.data.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(category)}
                        className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        aria-label={`Edit ${category.data.title}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(category.id)}
                        className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        aria-label={`Delete ${category.data.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subcategories */}
                {expandedCategories.has(category.id) &&
                  category.data.subcategories?.length > 0 && (
                    <div className="border-t bg-gray-50">
                      {category.data.subcategories.map((subcategory) => (
                        <div
                          key={subcategory.id}
                          className="px-6 py-3 ml-8 border-l-2 border-blue-200 hover:bg-gray-100"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <span className="inline-flex items-center justify-center w-6 h-6 mr-3 text-blue-400 rounded-full bg-blue-50">
                                <Tag className="w-3 h-3" />
                              </span>
                              <div>
                                <div className="flex items-center space-x-3">
                                  <span className="font-medium text-gray-800">
                                    {subcategory.title}
                                  </span>
                                  <span className="font-mono text-xs text-gray-500">
                                    {subcategory.href}
                                  </span>
                                </div>
                                {subcategory.description && (
                                  <p className="mt-1 text-sm text-gray-600">
                                    {subcategory.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg">
            <h3 className="mb-4 text-lg font-medium">Confirm Delete</h3>
            <p className="mb-6 text-gray-600">
              Are you sure you want to delete this category and all its
              subcategories? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
