"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";
import { Button } from "../../components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  PlusCircle,
  Edit,
  Trash2,
  Eye,
  Briefcase,
  Loader2,
  AlertCircle,
} from "lucide-react";
import AddServiceForm from ".//../components/add-service-form";
import EditServiceForm from ".//../components/edit-service-form";
import ViewService from ".//../components/view-service";
import { db, storage } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";

interface Service {
  id: string;
  name: string;
  details: string;
  mainImage: string;
  subImages: string[];
  video?: string; // Added video field
  createdAt: any;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("list");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.uid === "WgZpB5OscZQO4XHuic8FSDOYWFF3";

  // Fetch services from Firestore
  const fetchServices = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "/services"));
      const servicesData: Service[] = [];
      querySnapshot.forEach((doc) => {
        servicesData.push({
          id: doc.id,
          ...doc.data(),
        } as Service);
      });
      setServices(servicesData);
    } catch (error) {
      console.error("Error fetching services:", error);
      setErrorMessage("Failed to load services. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setErrorMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  // Delete service and its media files
  const handleDeleteService = async (service: Service) => {
    if (!confirm("Are you sure you want to delete this service?")) return;

    setDeleteLoading(service.id);
    try {
      // Delete from Firestore
      await deleteDoc(doc(db, "/services", service.id));

      // Delete main image from Storage
      try {
        const mainImageRef = ref(storage, service.mainImage);
        await deleteObject(mainImageRef);
      } catch (error) {
        console.error("Error deleting main image:", error);
      }

      // Delete sub images from Storage
      for (const imageUrl of service.subImages) {
        try {
          const imageRef = ref(storage, imageUrl);
          await deleteObject(imageRef);
        } catch (error) {
          console.error("Error deleting sub image:", error);
        }
      }

      // Delete video from Storage if exists
      if (service.video) {
        try {
          const videoRef = ref(storage, service.video);
          await deleteObject(videoRef);
        } catch (error) {
          console.error("Error deleting video:", error);
        }
      }

      // Update local state
      setServices(services.filter((s) => s.id !== service.id));
      setSuccessMessage("Service deleted successfully");
    } catch (error) {
      console.error("Error deleting service:", error);
      setErrorMessage("Failed to delete service. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  // View service details
  const handleViewService = (service: Service) => {
    setSelectedService(service);
    setActiveTab("view");
  };

  // Edit service
  const handleEditService = (service: Service) => {
    setSelectedService(service);
    setActiveTab("edit");
  };

  // Handle service added
  const handleServiceAdded = () => {
    fetchServices();
    setActiveTab("list");
    setSuccessMessage("Service added successfully");
  };

  // Handle service updated
  const handleServiceUpdated = () => {
    fetchServices();
    setActiveTab("list");
    setSelectedService(null);
    setSuccessMessage("Service updated successfully");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading services...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center">
          <Briefcase className="h-6 w-6 mr-2 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">
            Service Management
          </h1>
        </div>
        <Button
          onClick={() => setActiveTab("add")}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4 mr-2" /> Add New Service
        </Button>
      </div>

      {successMessage && (
        <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-green-500"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 bg-gray-100 p-1 rounded-md">
          <TabsTrigger
            value="list"
            className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
          >
            All Services
          </TabsTrigger>
          <TabsTrigger
            value="add"
            className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
          >
            Add Service
          </TabsTrigger>
          {selectedService && (
            <TabsTrigger
              value="view"
              className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
            >
              View Service
            </TabsTrigger>
          )}
          {selectedService && (
            <TabsTrigger
              value="edit"
              className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
            >
              Edit Service
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="list">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center mb-4">
              <Briefcase className="h-5 w-5 mr-2 text-blue-600" />
              <h2 className="text-lg font-medium">Services List</h2>
            </div>
            {services.length === 0 ? (
              <div className="py-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 text-lg mb-4">No services found</p>
                <p className="text-gray-500 mb-6">
                  Add your first service to get started
                </p>
                <Button
                  onClick={() => setActiveTab("add")}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <PlusCircle className="h-4 w-4 mr-2" /> Add Service
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden"
                  >
                    <div className="relative aspect-video">
                      <img
                        src={service.mainImage || "/placeholder.svg"}
                        alt={service.name}
                        className="object-cover w-full h-full"
                      />
                      {service.video && (
                        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                          Video Available
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-semibold mb-2">
                        {service.name}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                        {service.details.length > 100
                          ? `${service.details.substring(0, 100)}...`
                          : service.details}
                      </p>
                      <div className="flex justify-between pt-2 border-t border-gray-100">
                        <button
                          onClick={() => handleViewService(service)}
                          className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          <Eye className="h-4 w-4 mr-1.5" /> View
                        </button>
                        <button
                          onClick={() => handleEditService(service)}
                          className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-md transition-colors"
                        >
                          <Edit className="h-4 w-4 mr-1.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteService(service)}
                          disabled={deleteLoading === service.id}
                          className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleteLoading === service.id ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />{" "}
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4 mr-1.5" /> Delete
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="add">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <PlusCircle className="h-5 w-5 mr-2 text-blue-600" />
              <h2 className="text-lg font-medium">Add New Service</h2>
            </div>
            <AddServiceForm
              onServiceAdded={handleServiceAdded}
              onCancel={() => setActiveTab("list")}
            />
          </div>
        </TabsContent>

        <TabsContent value="view">
          {selectedService && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <Eye className="h-5 w-5 mr-2 text-blue-600" />
                <h2 className="text-lg font-medium">View Service</h2>
              </div>
              <ViewService
                service={selectedService}
                onBack={() => setActiveTab("list")}
                onEdit={() => setActiveTab("edit")}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="edit">
          {selectedService && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <Edit className="h-5 w-5 mr-2 text-blue-600" />
                <h2 className="text-lg font-medium">Edit Service</h2>
              </div>
              <EditServiceForm
                service={selectedService}
                onServiceUpdated={handleServiceUpdated}
                onCancel={() => setActiveTab("list")}
              />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
