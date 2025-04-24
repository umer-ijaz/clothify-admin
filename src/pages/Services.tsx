"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { PlusCircle, Edit, Trash2, Eye } from "lucide-react";
import AddServiceForm from ".//../components/add-service-form";
import EditServiceForm from ".//../components/edit-service-form";
import ViewService from ".//../components/view-service";
import { db, storage } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext"; // Adjust path if needed

interface Service {
  id: string;
  name: string;
  details: string;
  mainImage: string;
  subImages: string[];
  createdAt: any;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("list");
  const [selectedService, setSelectedService] = useState<Service | null>(null);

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
      alert("Failed to load services. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Delete service and its images
  const handleDeleteService = async (service: Service) => {
    if (!confirm("Are you sure you want to delete this service?")) return;

    try {
      // ✅ Correct Firestore delete path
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

      // Update local state
      setServices(services.filter((s) => s.id !== service.id));

      alert("Service deleted successfully");
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Failed to delete service. Please try again.");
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
    alert("Service added successfully");
  };

  // Handle service updated
  const handleServiceUpdated = () => {
    fetchServices();
    setActiveTab("list");
    setSelectedService(null);
    alert("Service updated successfully");
  };

  return (
    <div className="container px-10 py-8 mx-auto">
      <h1 className="mb-8 text-3xl font-bold">Service Management</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="list">All Services</TabsTrigger>
          <TabsTrigger value="add">Add Service</TabsTrigger>
          {selectedService && (
            <TabsTrigger value="view">View Service</TabsTrigger>
          )}
          {selectedService && (
            <TabsTrigger value="edit">Edit Service</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="list">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Services List</h2>
            <Button onClick={() => setActiveTab("add")}>
              <PlusCircle className="w-4 h-4 mr-2" /> Add New Service
            </Button>
          </div>

          {loading ? (
            <div className="py-8 text-center">Loading services...</div>
          ) : services.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                No services found. Add your first service!
              </p>
              <Button onClick={() => setActiveTab("add")} className="mt-4">
                <PlusCircle className="w-4 h-4 mr-2" /> Add Service
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <Card key={service.id} className="overflow-hidden">
                  <div className="relative aspect-video">
                    <img
                      src={service.mainImage || "/placeholder.svg"}
                      alt={service.name}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <CardHeader>
                    <CardTitle>{service.name}</CardTitle>
                    <CardDescription>
                      {service.details.length > 100
                        ? `${service.details.substring(0, 100)}...`
                        : service.details}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="flex justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewService(service)}
                    >
                      <Eye className="w-4 h-4 mr-2" /> View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditService(service)}
                    >
                      <Edit className="w-4 h-4 mr-2" /> Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteService(service)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="add">
          <AddServiceForm
            onServiceAdded={handleServiceAdded}
            onCancel={() => setActiveTab("list")}
          />
        </TabsContent>

        <TabsContent value="view">
          {selectedService && (
            <ViewService
              service={selectedService}
              onBack={() => setActiveTab("list")}
              onEdit={() => setActiveTab("edit")}
            />
          )}
        </TabsContent>

        <TabsContent value="edit">
          {selectedService && (
            <EditServiceForm
              service={selectedService}
              onServiceUpdated={handleServiceUpdated}
              onCancel={() => setActiveTab("list")}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
