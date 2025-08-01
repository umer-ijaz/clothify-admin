"use client";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { ArrowLeft, Edit, Play } from "lucide-react";
import { format } from "date-fns";

interface Service {
  id: string;
  name: string;
  details: string;
  mainImage: string;
  subImages: string[];
  video?: string;
  createdAt: any;
}

interface ViewServiceProps {
  service: Service;
  onBack: () => void;
  onEdit: () => void;
}

export default function ViewService({
  service,
  onBack,
  onEdit,
}: ViewServiceProps) {
  // Format the date
  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    try {
      // Handle Firestore Timestamp
      if (timestamp.toDate) {
        return format(timestamp.toDate(), "PPP");
      }
      // Handle regular Date object or string
      return format(new Date(timestamp), "PPP");
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Invalid date";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center">
          <Button variant="ghost" size="sm" onClick={onBack} className="mr-2">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <CardTitle>{service.name}</CardTitle>
            <CardDescription>
              Created on {formatDate(service.createdAt)}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="w-4 h-4 mr-2" /> Edit
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-lg font-medium">Main Image</h3>
            <div className="overflow-hidden rounded-lg">
              <img
                src={service.mainImage || "/placeholder.svg"}
                alt={service.name}
                className="w-full max-h-[400px] object-contain"
              />
            </div>
          </div>

          {service.video && (
            <div>
              <h3 className="flex items-center mb-2 text-lg font-medium">
                <Play className="w-5 h-5 mr-2" />
                Service Video
              </h3>
              <div className="overflow-hidden bg-black rounded-lg">
                <video
                  src={service.video}
                  controls
                  className="w-full max-h-[400px]"
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-2 text-lg font-medium">Service Details</h3>
            <div className="prose max-w-none">
              <p className="whitespace-pre-wrap">{service.details}</p>
            </div>
          </div>

          {service.subImages.length > 0 && (
            <div>
              <h3 className="mb-2 text-lg font-medium">Additional Images</h3>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {service.subImages.map((image, index) => (
                  <div key={index} className="overflow-hidden rounded-lg">
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`${service.name} - Image ${index + 1}`}
                      className="object-cover w-full h-40"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back to List
        </Button>
      </CardFooter>
    </Card>
  );
}
