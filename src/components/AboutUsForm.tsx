"use client";
import type React from "react";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  PlusCircle,
  X,
  Save,
  Upload,
  Loader2,
  AlertCircle,
  ImageIcon,
  Info,
  Heart,
  Award,
  Truck,
  Users,
  ShoppingBag,
  Clock,
  MapPin,
  Video,
} from "lucide-react";
import { db, storage } from "../firebase/config";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}

interface MissionValue {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface ChooseUsReason {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface ContactInfo {
  address: {
    line1: string;
    line2: string;
    line3: string;
  };
  hours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  support: {
    email: string;
    phone: string;
    chat: string;
  };
}

interface CTASection {
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
}

interface VideoSection {
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  enabled: boolean;
}

interface AboutUsData {
  // Our Story Section
  storyTitle: string;
  storyText: string[];
  storyImage: string;
  // Team Section
  teamTitle: string;
  teamDescription: string;
  teamMembers: TeamMember[];
  // Mission Statement Section
  missionTitle: string;
  missionDescription: string;
  missionValues: MissionValue[];
  // Why Choose Us Section
  chooseUsTitle: string;
  chooseUsDescription: string;
  chooseUsReasons: ChooseUsReason[];
  // Contact Info Section
  contactInfo: ContactInfo;
  // CTA Section
  ctaSection: CTASection;
  // Video Section
  videoSection: VideoSection;
}

// Default values for icons
const ICON_OPTIONS = [
  { value: "heart", label: "Heart", component: Heart },
  { value: "award", label: "Award", component: Award },
  { value: "truck", label: "Truck", component: Truck },
  { value: "users", label: "Users", component: Users },
  { value: "shopping-bag", label: "Shopping Bag", component: ShoppingBag },
  { value: "clock", label: "Clock", component: Clock },
  { value: "map-pin", label: "Map Pin", component: MapPin },
];

function AboutUsForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aboutData, setAboutData] = useState<AboutUsData>({
    // Our Story Section
    storyTitle: "Our Story",
    storyText: ["", "", ""],
    storyImage: "",
    // Team Section
    teamTitle: "Meet Our Team",
    teamDescription: "",
    teamMembers: [],
    // Mission Statement Section
    missionTitle: "Mission Statement",
    missionDescription:
      "These principles guide everything we do and help us deliver an exceptional experience to our customers.",
    missionValues: [
      {
        id: "1",
        title: "Customer First",
        description:
          "We prioritize our customers' needs and strive to exceed their expectations in every interaction.",
        icon: "heart",
      },
      {
        id: "2",
        title: "Quality",
        description:
          "We carefully curate our product selection to ensure we offer only the highest quality items.",
        icon: "award",
      },
      {
        id: "3",
        title: "Reliability",
        description:
          "We deliver on our promises with fast shipping, secure transactions, and dependable service.",
        icon: "truck",
      },
      {
        id: "4",
        title: "Community",
        description:
          "We build meaningful relationships with our customers, partners, and the communities we serve.",
        icon: "users",
      },
    ],
    // Why Choose Us Section
    chooseUsTitle: "Why Choose Us",
    chooseUsDescription:
      "We're committed to providing you with the best online shopping experience possible.",
    chooseUsReasons: [
      {
        id: "1",
        title: "Wide Selection",
        description:
          "Browse thousands of products across multiple categories to find exactly what you need.",
        icon: "shopping-bag",
      },
      {
        id: "2",
        title: "Fast Delivery",
        description:
          "Enjoy quick and reliable shipping options to get your purchases delivered right to your doorstep.",
        icon: "clock",
      },
      {
        id: "3",
        title: "Global Reach",
        description:
          "We ship to customers worldwide, bringing our products to shoppers across the globe.",
        icon: "map-pin",
      },
    ],
    // Contact Info Section
    contactInfo: {
      address: {
        line1: "123 Commerce Street",
        line2: "Suite 500",
        line3: "New York, NY 10001",
      },
      hours: {
        weekdays: "Monday - Friday: 9am - 6pm",
        saturday: "Saturday: 10am - 4pm",
        sunday: "Sunday: Closed",
      },
      support: {
        email: "support@danielsecommerce.com",
        phone: "(555) 123-4567",
        chat: "Available 24/7",
      },
    },
    // CTA Section
    ctaSection: {
      title: "Ready to Start Shopping?",
      description:
        "Join thousands of satisfied customers who trust Daniel's E-commerce for their shopping needs.",
      buttonText: "Browse Our Products",
      buttonLink: "/",
    },
    // Video Section
    videoSection: {
      title: "Watch Our Story",
      description:
        "Get to know us better through our company introduction video.",
      videoUrl: "",
      thumbnailUrl: "",
      enabled: false,
    },
  });

  const [storyImageFile, setStoryImageFile] = useState<File | null>(null);
  const [storyImagePreview, setStoryImagePreview] = useState<string>("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("story");

  // Fetch about us data
  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const docRef = doc(db, "settings", "aboutUs");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          // Merge with default values to ensure all fields exist
          setAboutData((prevData) => ({
            ...prevData,
            ...data,
            // Ensure nested objects are properly merged
            contactInfo: {
              ...prevData.contactInfo,
              ...(data.contactInfo || {}),
            },
            ctaSection: {
              ...prevData.ctaSection,
              ...(data.ctaSection || {}),
            },
            videoSection: {
              ...prevData.videoSection,
              ...(data.videoSection || {}),
            },
            // Ensure arrays exist
            missionValues: data.missionValues || prevData.missionValues,
            chooseUsReasons: data.chooseUsReasons || prevData.chooseUsReasons,
          }));
          setStoryImagePreview(data.storyImage || "");
          setVideoPreview(data.videoSection?.videoUrl || "");
        }
      } catch (error) {
        console.error("Error fetching about data:", error);
        setErrorMessage("Failed to load About Us data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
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

  // Handle story image selection
  const handleStoryImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setStoryImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setStoryImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle video file selection
  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Check file size (limit to 100MB)
      if (file.size > 100 * 1024 * 1024) {
        setErrorMessage("Video file size must be less than 100MB");
        return;
      }

      // Check file type
      if (!file.type.startsWith("video/")) {
        setErrorMessage("Please select a valid video file");
        return;
      }

      setVideoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setVideoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload video to Firebase Storage
  const uploadVideo = async () => {
    if (!videoFile) return null;

    setUploadingVideo(true);
    try {
      const storageRef = ref(
        storage,
        `about-us/videos/video-${Date.now()}-${videoFile.name}`
      );
      await uploadBytes(storageRef, videoFile);
      const videoUrl = await getDownloadURL(storageRef);

      // Update video section with new URL
      setAboutData((prev) => ({
        ...prev,
        videoSection: {
          ...prev.videoSection,
          videoUrl: videoUrl,
        },
      }));

      setVideoPreview(videoUrl);
      setSuccessMessage("Video uploaded successfully!");
      return videoUrl;
    } catch (error) {
      console.error("Error uploading video:", error);
      setErrorMessage("Failed to upload video. Please try again.");
      return null;
    } finally {
      setUploadingVideo(false);
    }
  };

  // Handle text changes in story paragraphs
  const handleStoryTextChange = (index: number, value: string) => {
    const newTexts = [...aboutData.storyText];
    newTexts[index] = value;
    setAboutData({ ...aboutData, storyText: newTexts });
  };

  // Add a story paragraph
  const addStoryParagraph = () => {
    setAboutData({
      ...aboutData,
      storyText: [...aboutData.storyText, ""],
    });
  };

  // Remove a story paragraph
  const removeStoryParagraph = (index: number) => {
    const newTexts = [...aboutData.storyText];
    newTexts.splice(index, 1);
    setAboutData({ ...aboutData, storyText: newTexts });
  };

  // Handle team member image upload
  const handleTeamMemberImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const storageRef = ref(
          storage,
          `about-us/team-${Date.now()}-${file.name}`
        );
        await uploadBytes(storageRef, file);
        const imageUrl = await getDownloadURL(storageRef);
        const newMembers = [...aboutData.teamMembers];
        newMembers[index] = { ...newMembers[index], image: imageUrl };
        setAboutData({ ...aboutData, teamMembers: newMembers });
      } catch (error) {
        console.error("Error uploading team member image:", error);
        setErrorMessage(
          "Failed to upload team member image. Please try again."
        );
      }
    }
  };

  // Add team member
  const addTeamMember = () => {
    setAboutData({
      ...aboutData,
      teamMembers: [
        ...aboutData.teamMembers,
        { id: Date.now().toString(), name: "", role: "", bio: "", image: "" },
      ],
    });
  };

  // Remove team member
  const removeTeamMember = (index: number) => {
    const newMembers = [...aboutData.teamMembers];
    newMembers.splice(index, 1);
    setAboutData({ ...aboutData, teamMembers: newMembers });
  };

  // Update team member data
  const updateTeamMember = (
    index: number,
    field: keyof TeamMember,
    value: string
  ) => {
    const newMembers = [...aboutData.teamMembers];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setAboutData({ ...aboutData, teamMembers: newMembers });
  };

  // Add mission value
  const addMissionValue = () => {
    setAboutData({
      ...aboutData,
      missionValues: [
        ...aboutData.missionValues,
        {
          id: Date.now().toString(),
          title: "",
          description: "",
          icon: "heart",
        },
      ],
    });
  };

  // Remove mission value
  const removeMissionValue = (index: number) => {
    const newValues = [...aboutData.missionValues];
    newValues.splice(index, 1);
    setAboutData({ ...aboutData, missionValues: newValues });
  };

  // Update mission value
  const updateMissionValue = (
    index: number,
    field: keyof MissionValue,
    value: string
  ) => {
    const newValues = [...aboutData.missionValues];
    newValues[index] = { ...newValues[index], [field]: value };
    setAboutData({ ...aboutData, missionValues: newValues });
  };

  // Add choose us reason
  const addChooseUsReason = () => {
    setAboutData({
      ...aboutData,
      chooseUsReasons: [
        ...aboutData.chooseUsReasons,
        {
          id: Date.now().toString(),
          title: "",
          description: "",
          icon: "shopping-bag",
        },
      ],
    });
  };

  // Remove choose us reason
  const removeChooseUsReason = (index: number) => {
    const newReasons = [...aboutData.chooseUsReasons];
    newReasons.splice(index, 1);
    setAboutData({ ...aboutData, chooseUsReasons: newReasons });
  };

  // Update choose us reason
  const updateChooseUsReason = (
    index: number,
    field: keyof ChooseUsReason,
    value: string
  ) => {
    const newReasons = [...aboutData.chooseUsReasons];
    newReasons[index] = { ...newReasons[index], [field]: value };
    setAboutData({ ...aboutData, chooseUsReasons: newReasons });
  };

  // Update contact info
  const updateContactInfo = (
    section: keyof ContactInfo,
    field: string,
    value: string
  ) => {
    setAboutData({
      ...aboutData,
      contactInfo: {
        ...aboutData.contactInfo,
        [section]: {
          ...aboutData.contactInfo[section],
          [field]: value,
        },
      },
    });
  };

  // Update CTA section
  const updateCTASection = (field: keyof CTASection, value: string) => {
    setAboutData({
      ...aboutData,
      ctaSection: {
        ...aboutData.ctaSection,
        [field]: value,
      },
    });
  };

  // Update Video section
  const updateVideoSection = (
    field: keyof VideoSection,
    value: string | boolean
  ) => {
    setAboutData({
      ...aboutData,
      videoSection: {
        ...aboutData.videoSection,
        [field]: value,
      },
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    try {
      let storyImageUrl = aboutData.storyImage;
      let videoUrl = aboutData.videoSection.videoUrl;

      // Upload story image if changed
      if (storyImageFile) {
        const storageRef = ref(storage, `about-us/story-${Date.now()}`);
        await uploadBytes(storageRef, storyImageFile);
        storyImageUrl = await getDownloadURL(storageRef);
      }

      // Upload video if changed
      if (videoFile) {
        const uploadedVideoUrl = await uploadVideo();
        if (uploadedVideoUrl) {
          videoUrl = uploadedVideoUrl;
        }
      }

      // Save to Firestore
      await setDoc(doc(db, "settings", "aboutUs"), {
        ...aboutData,
        storyImage: storyImageUrl,
        videoSection: {
          ...aboutData.videoSection,
          videoUrl: videoUrl,
        },
      });
      setSuccessMessage("About Us page updated successfully!");
    } catch (error) {
      console.error("Error saving about us data:", error);
      setErrorMessage("Failed to update About Us page. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Render icon component based on icon name
  const renderIcon = (iconName: string) => {
    const icon = ICON_OPTIONS.find((i) => i.value === iconName);
    if (!icon) return <Heart className="w-5 h-5" />;
    const IconComponent = icon.component;
    return <IconComponent className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading about us...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="p-4 border-l-4 border-green-500 rounded-md bg-green-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-green-500"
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
        <div className="p-4 border-l-4 border-red-500 rounded-md bg-red-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      <div className="p-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center mb-4">
          <Info className="w-5 h-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Edit About Us Page</h2>
        </div>

        {/* Tabs for different sections */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex flex-wrap -mb-px">
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "story"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("story")}
            >
              Our Story
            </button>
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "video"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("video")}
            >
              Video
            </button>
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "team"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("team")}
            >
              Team
            </button>
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "mission"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("mission")}
            >
              Mission
            </button>
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "whyus"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("whyus")}
            >
              Why Choose Us
            </button>
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "contact"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("contact")}
            >
              Contact Info
            </button>
            <button
              className={`mr-2 inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === "cta"
                  ? "text-blue-600 border-blue-600"
                  : "border-transparent hover:text-gray-600 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("cta")}
            >
              CTA Section
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Our Story Section */}
          {activeTab === "story" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Our Story Section
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="storyTitle"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Section Title
                  </label>
                  <input
                    id="storyTitle"
                    type="text"
                    value={aboutData.storyTitle}
                    onChange={(e) =>
                      setAboutData({ ...aboutData, storyTitle: e.target.value })
                    }
                    placeholder="Our Story"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Story Paragraphs
                  </label>
                  {aboutData.storyText.map((text, index) => (
                    <div key={index} className="flex gap-3 mt-2">
                      <textarea
                        value={text}
                        onChange={(e) =>
                          handleStoryTextChange(index, e.target.value)
                        }
                        placeholder={`Paragraph ${index + 1}`}
                        className="min-h-[100px] resize-y block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 white-space: pre-wrap"
                      />
                      <button
                        type="button"
                        onClick={() => removeStoryParagraph(index)}
                        className="flex items-center justify-center flex-shrink-0 w-10 h-10 text-white bg-red-600 rounded-md hover:bg-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addStoryParagraph}
                    className="inline-flex items-center px-3 py-2 mt-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" /> Add Paragraph
                  </button>
                </div>
                <div>
                  <label
                    htmlFor="storyImage"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Story Image
                  </label>
                  <div className="mt-2">
                    {storyImagePreview ? (
                      <div className="relative overflow-hidden bg-gray-100 border border-gray-200 rounded-md">
                        <img
                          src={storyImagePreview || "/placeholder.svg"}
                          alt="Story preview"
                          className="object-cover w-full max-h-[300px]"
                        />
                        <div className="absolute bottom-2 right-2">
                          <label className="cursor-pointer bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors">
                            <input
                              type="file"
                              id="storyImage"
                              accept="image/*"
                              className="hidden"
                              onChange={handleStoryImageChange}
                            />
                            <Upload className="w-4 h-4 inline mr-1.5" />
                            Change Image
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="p-12 text-center border-2 border-gray-300 border-dashed rounded-md">
                        <ImageIcon className="w-12 h-12 mx-auto text-gray-400" />
                        <div className="mt-4">
                          <label className="inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                              type="file"
                              id="storyImage"
                              accept="image/*"
                              className="hidden"
                              onChange={handleStoryImageChange}
                            />
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Image
                          </label>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                          PNG, JPG, GIF up to 10MB
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Video Section */}
          {activeTab === "video" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Video Section
                </h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    id="videoEnabled"
                    type="checkbox"
                    checked={aboutData.videoSection.enabled}
                    onChange={(e) =>
                      updateVideoSection("enabled", e.target.checked)
                    }
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <label
                    htmlFor="videoEnabled"
                    className="ml-2 text-sm font-medium text-gray-700"
                  >
                    Enable video section on About Us page
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="videoTitle"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Video Section Title
                  </label>
                  <input
                    id="videoTitle"
                    type="text"
                    value={aboutData.videoSection.title}
                    onChange={(e) =>
                      updateVideoSection("title", e.target.value)
                    }
                    placeholder="Watch Our Story"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="videoDescription"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Video Description
                  </label>
                  <textarea
                    id="videoDescription"
                    value={aboutData.videoSection.description}
                    onChange={(e) =>
                      updateVideoSection("description", e.target.value)
                    }
                    placeholder="Get to know us better through our company introduction video."
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Company Video
                  </label>
                  <div className="mt-2">
                    {videoPreview ? (
                      <div className="relative overflow-hidden bg-gray-100 border border-gray-200 rounded-md">
                        <video
                          src={videoPreview}
                          controls
                          className="w-full max-h-[400px]"
                          preload="metadata"
                        >
                          Your browser does not support the video tag.
                        </video>
                        <div className="absolute bottom-2 right-2">
                          <label className="cursor-pointer bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors">
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={handleVideoChange}
                            />
                            <Upload className="w-4 h-4 inline mr-1.5" />
                            Change Video
                          </label>
                        </div>
                      </div>
                    ) : (
                      <div className="p-12 text-center border-2 border-gray-300 border-dashed rounded-md">
                        <Video className="w-12 h-12 mx-auto text-gray-400" />
                        <div className="mt-4">
                          <label className="inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={handleVideoChange}
                            />
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Video
                          </label>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                          MP4, WebM, OGV up to 100MB
                        </p>
                      </div>
                    )}
                  </div>

                  {videoFile && !aboutData.videoSection.videoUrl && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={uploadVideo}
                        disabled={uploadingVideo}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {uploadingVideo ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading Video...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Video to Server
                          </>
                        )}
                      </button>
                      <p className="mt-2 text-sm text-gray-500">
                        Click to upload the video to Firebase Storage before
                        saving the form.
                      </p>
                    </div>
                  )}
                </div>

                {aboutData.videoSection.enabled && (
                  <div className="p-4 mt-6 bg-gray-50 rounded-lg">
                    <h4 className="mb-2 text-lg font-semibold text-gray-800">
                      Preview:
                    </h4>
                    <div className="py-8 text-center">
                      <h2 className="mb-3 text-2xl font-bold text-gray-900">
                        {aboutData.videoSection.title || "Watch Our Story"}
                      </h2>
                      <p className="max-w-2xl mx-auto mb-6 text-gray-600">
                        {aboutData.videoSection.description ||
                          "Get to know us better through our company introduction video."}
                      </p>
                      {videoPreview ? (
                        <div className="max-w-2xl mx-auto">
                          <video
                            src={videoPreview}
                            controls
                            className="w-full rounded-lg shadow-lg"
                            preload="metadata"
                          >
                            Your browser does not support the video tag.
                          </video>
                        </div>
                      ) : (
                        <div className="max-w-2xl mx-auto p-8 bg-gray-200 rounded-lg">
                          <Video className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-500">No video uploaded yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Team Section */}
          {activeTab === "team" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Team Section
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="teamTitle"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Section Title
                  </label>
                  <input
                    id="teamTitle"
                    type="text"
                    value={aboutData.teamTitle}
                    onChange={(e) =>
                      setAboutData({ ...aboutData, teamTitle: e.target.value })
                    }
                    placeholder="Meet Our Team"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="teamDescription"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Team Description
                  </label>
                  <textarea
                    id="teamDescription"
                    value={aboutData.teamDescription}
                    onChange={(e) =>
                      setAboutData({
                        ...aboutData,
                        teamDescription: e.target.value,
                      })
                    }
                    placeholder="The dedicated professionals behind our company..."
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                  />
                </div>
              </div>
              {/* Team Members */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Team Members
                  </label>
                  <button
                    type="button"
                    onClick={addTeamMember}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" /> Add Team Member
                  </button>
                </div>
                {aboutData.teamMembers.length === 0 ? (
                  <div className="p-6 text-center border border-gray-200 rounded-md bg-gray-50">
                    <p className="text-gray-500">No team members added yet.</p>
                    <button
                      type="button"
                      onClick={addTeamMember}
                      className="inline-flex items-center px-4 py-2 mt-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                    >
                      <PlusCircle className="w-4 h-4 mr-2" /> Add Your First
                      Team Member
                    </button>
                  </div>
                ) : (
                  aboutData.teamMembers.map((member, index) => (
                    <div
                      key={member.id}
                      className="relative p-5 bg-white border border-gray-200 rounded-lg shadow-sm"
                    >
                      <button
                        type="button"
                        className="absolute flex items-center justify-center w-8 h-8 text-white bg-red-600 rounded-md top-3 right-3 hover:bg-red-700"
                        onClick={() => removeTeamMember(index)}
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Name
                            </label>
                            <input
                              type="text"
                              value={member.name}
                              onChange={(e) =>
                                updateTeamMember(index, "name", e.target.value)
                              }
                              placeholder="Team member name"
                              className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Role/Position
                            </label>
                            <input
                              type="text"
                              value={member.role}
                              onChange={(e) =>
                                updateTeamMember(index, "role", e.target.value)
                              }
                              placeholder="e.g. CEO, Designer"
                              className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Bio
                            </label>
                            <textarea
                              value={member.bio}
                              onChange={(e) =>
                                updateTeamMember(index, "bio", e.target.value)
                              }
                              placeholder="A short biography"
                              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Profile Image
                          </label>
                          <div className="mt-1">
                            {member.image ? (
                              <div className="relative overflow-hidden bg-gray-100 border border-gray-200 rounded-md">
                                <img
                                  src={member.image || "/placeholder.svg"}
                                  alt={`${member.name || "Team member"}`}
                                  className="object-cover w-full h-64"
                                />
                                <div className="absolute bottom-2 right-2">
                                  <button
                                    type="button"
                                    className="bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                                    onClick={() =>
                                      document
                                        .getElementById(`member-image-${index}`)
                                        ?.click()
                                    }
                                  >
                                    <Upload className="h-4 w-4 mr-1.5 inline" />{" "}
                                    Change
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center h-64 p-12 text-center border-2 border-gray-300 border-dashed rounded-md">
                                <ImageIcon className="w-12 h-12 mx-auto text-gray-400" />
                                <div className="mt-4">
                                  <button
                                    type="button"
                                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                                    onClick={() =>
                                      document
                                        .getElementById(`member-image-${index}`)
                                        ?.click()
                                    }
                                  >
                                    <Upload className="w-4 h-4 mr-2" /> Upload
                                    Image
                                  </button>
                                </div>
                                <p className="mt-2 text-xs text-gray-500">
                                  PNG, JPG, GIF up to 10MB
                                </p>
                              </div>
                            )}
                            <input
                              id={`member-image-${index}`}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleTeamMemberImageChange(e, index)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Mission Statement Section */}
          {activeTab === "mission" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Mission Statement Section
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="missionTitle"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Section Title
                  </label>
                  <input
                    id="missionTitle"
                    type="text"
                    value={aboutData.missionTitle}
                    onChange={(e) =>
                      setAboutData({
                        ...aboutData,
                        missionTitle: e.target.value,
                      })
                    }
                    placeholder="Mission Statement"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="missionDescription"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Mission Description
                  </label>
                  <textarea
                    id="missionDescription"
                    value={aboutData.missionDescription}
                    onChange={(e) =>
                      setAboutData({
                        ...aboutData,
                        missionDescription: e.target.value,
                      })
                    }
                    placeholder="These principles guide everything we do..."
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                  />
                </div>
              </div>
              {/* Mission Values */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Mission Values
                  </label>
                  <button
                    type="button"
                    onClick={addMissionValue}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" /> Add Value
                  </button>
                </div>
                {aboutData.missionValues.map((value, index) => (
                  <div
                    key={value.id}
                    className="relative p-5 bg-white border border-gray-200 rounded-lg shadow-sm"
                  >
                    <button
                      type="button"
                      className="absolute flex items-center justify-center w-8 h-8 text-white bg-red-600 rounded-md top-3 right-3 hover:bg-red-700"
                      onClick={() => removeMissionValue(index)}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Title
                          </label>
                          <input
                            type="text"
                            value={value.title}
                            onChange={(e) =>
                              updateMissionValue(index, "title", e.target.value)
                            }
                            placeholder="Value title"
                            className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Description
                          </label>
                          <textarea
                            value={value.description}
                            onChange={(e) =>
                              updateMissionValue(
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="Value description"
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Icon
                        </label>
                        <div className="mt-2">
                          <select
                            value={value.icon}
                            onChange={(e) =>
                              updateMissionValue(index, "icon", e.target.value)
                            }
                            className="block w-full py-2 pl-3 pr-10 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          >
                            {ICON_OPTIONS.map((icon) => (
                              <option key={icon.value} value={icon.value}>
                                {icon.label}
                              </option>
                            ))}
                          </select>
                          <div className="p-4 mt-4 border border-gray-200 rounded-md">
                            <div className="flex items-center justify-center">
                              <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
                                {renderIcon(value.icon)}
                              </div>
                            </div>
                            <p className="mt-2 text-sm text-center text-gray-500">
                              Icon Preview
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Why Choose Us Section */}
          {activeTab === "whyus" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Why Choose Us Section
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="chooseUsTitle"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Section Title
                  </label>
                  <input
                    id="chooseUsTitle"
                    type="text"
                    value={aboutData.chooseUsTitle}
                    onChange={(e) =>
                      setAboutData({
                        ...aboutData,
                        chooseUsTitle: e.target.value,
                      })
                    }
                    placeholder="Why Choose Us"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="chooseUsDescription"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Section Description
                  </label>
                  <textarea
                    id="chooseUsDescription"
                    value={aboutData.chooseUsDescription}
                    onChange={(e) =>
                      setAboutData({
                        ...aboutData,
                        chooseUsDescription: e.target.value,
                      })
                    }
                    placeholder="We're committed to providing you with the best..."
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                  />
                </div>
              </div>
              {/* Choose Us Reasons */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Reasons to Choose Us
                  </label>
                  <button
                    type="button"
                    onClick={addChooseUsReason}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" /> Add Reason
                  </button>
                </div>
                {aboutData.chooseUsReasons.map((reason, index) => (
                  <div
                    key={reason.id}
                    className="relative p-5 bg-white border border-gray-200 rounded-lg shadow-sm"
                  >
                    <button
                      type="button"
                      className="absolute flex items-center justify-center w-8 h-8 text-white bg-red-600 rounded-md top-3 right-3 hover:bg-red-700"
                      onClick={() => removeChooseUsReason(index)}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Title
                          </label>
                          <input
                            type="text"
                            value={reason.title}
                            onChange={(e) =>
                              updateChooseUsReason(
                                index,
                                "title",
                                e.target.value
                              )
                            }
                            placeholder="Reason title"
                            className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            Description
                          </label>
                          <textarea
                            value={reason.description}
                            onChange={(e) =>
                              updateChooseUsReason(
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="Reason description"
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Icon
                        </label>
                        <div className="mt-2">
                          <select
                            value={reason.icon}
                            onChange={(e) =>
                              updateChooseUsReason(
                                index,
                                "icon",
                                e.target.value
                              )
                            }
                            className="block w-full py-2 pl-3 pr-10 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          >
                            {ICON_OPTIONS.map((icon) => (
                              <option key={icon.value} value={icon.value}>
                                {icon.label}
                              </option>
                            ))}
                          </select>
                          <div className="p-4 mt-4 border border-gray-200 rounded-md">
                            <div className="flex items-center justify-center">
                              <div className="flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full">
                                {renderIcon(reason.icon)}
                              </div>
                            </div>
                            <p className="mt-2 text-sm text-center text-gray-500">
                              Icon Preview
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact Info Section */}
          {activeTab === "contact" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Contact Information Section
                </h3>
              </div>
              <div className="space-y-6">
                {/* Address */}
                <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
                  <h4 className="flex items-center mb-4 font-medium text-gray-700 text-md">
                    <MapPin className="w-5 h-5 mr-2 text-gray-600" />
                    Our Location
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.address.line1}
                        onChange={(e) =>
                          updateContactInfo("address", "line1", e.target.value)
                        }
                        placeholder="Street address"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.address.line2}
                        onChange={(e) =>
                          updateContactInfo("address", "line2", e.target.value)
                        }
                        placeholder="Suite, floor, etc."
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Address Line 3
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.address.line3}
                        onChange={(e) =>
                          updateContactInfo("address", "line3", e.target.value)
                        }
                        placeholder="City, State, ZIP"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
                {/* Business Hours */}
                <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
                  <h4 className="flex items-center mb-4 font-medium text-gray-700 text-md">
                    <Clock className="w-5 h-5 mr-2 text-gray-600" />
                    Business Hours
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Weekdays
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.hours.weekdays}
                        onChange={(e) =>
                          updateContactInfo("hours", "weekdays", e.target.value)
                        }
                        placeholder="Monday - Friday: 9am - 6pm"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Saturday
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.hours.saturday}
                        onChange={(e) =>
                          updateContactInfo("hours", "saturday", e.target.value)
                        }
                        placeholder="Saturday: 10am - 4pm"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Sunday
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.hours.sunday}
                        onChange={(e) =>
                          updateContactInfo("hours", "sunday", e.target.value)
                        }
                        placeholder="Sunday: Closed"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
                {/* Customer Support */}
                <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
                  <h4 className="flex items-center mb-4 font-medium text-gray-700 text-md">
                    <Users className="w-5 h-5 mr-2 text-gray-600" />
                    Customer Support
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <input
                        type="email"
                        value={aboutData.contactInfo.support.email}
                        onChange={(e) =>
                          updateContactInfo("support", "email", e.target.value)
                        }
                        placeholder="support@example.com"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.support.phone}
                        onChange={(e) =>
                          updateContactInfo("support", "phone", e.target.value)
                        }
                        placeholder="(555) 123-4567"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Live Chat
                      </label>
                      <input
                        type="text"
                        value={aboutData.contactInfo.support.chat}
                        onChange={(e) =>
                          updateContactInfo("support", "chat", e.target.value)
                        }
                        placeholder="Available 24/7"
                        className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CTA Section */}
          {activeTab === "cta" && (
            <div className="space-y-6">
              <div>
                <h3 className="pb-2 font-medium text-gray-700 border-b border-gray-200 text-md">
                  Call to Action Section
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="ctaTitle"
                    className="block text-sm font-medium text-gray-700"
                  >
                    CTA Title
                  </label>
                  <input
                    id="ctaTitle"
                    type="text"
                    value={aboutData.ctaSection.title}
                    onChange={(e) => updateCTASection("title", e.target.value)}
                    placeholder="Ready to Start Shopping?"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ctaDescription"
                    className="block text-sm font-medium text-gray-700"
                  >
                    CTA Description
                  </label>
                  <textarea
                    id="ctaDescription"
                    value={aboutData.ctaSection.description}
                    onChange={(e) =>
                      updateCTASection("description", e.target.value)
                    }
                    placeholder="Join thousands of satisfied customers..."
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-[100px] resize-y white-space: pre-wrap"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ctaButtonText"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Button Text
                  </label>
                  <input
                    id="ctaButtonText"
                    type="text"
                    value={aboutData.ctaSection.buttonText}
                    onChange={(e) =>
                      updateCTASection("buttonText", e.target.value)
                    }
                    placeholder="Browse Our Products"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ctaButtonLink"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Button Link
                  </label>
                  <input
                    id="ctaButtonLink"
                    type="text"
                    value={aboutData.ctaSection.buttonLink}
                    onChange={(e) =>
                      updateCTASection("buttonLink", e.target.value)
                    }
                    placeholder="/"
                    className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="p-4 mt-6 text-white rounded-lg bg-gradient-to-r from-red-600 to-orange-500">
                  <h4 className="mb-2 text-xl font-bold">Preview:</h4>
                  <div className="py-8 text-center">
                    <h2 className="mb-3 text-2xl font-bold">
                      {aboutData.ctaSection.title || "Ready to Start Shopping?"}
                    </h2>
                    <p className="max-w-2xl mx-auto mb-6 text-lg">
                      {aboutData.ctaSection.description ||
                        "Join thousands of satisfied customers who trust us for their shopping needs."}
                    </p>
                    <button
                      type="button"
                      className="inline-block px-6 py-2 text-lg font-semibold text-red-600 bg-white rounded-md"
                    >
                      {aboutData.ctaSection.buttonText || "Browse Our Products"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AboutUsForm;
