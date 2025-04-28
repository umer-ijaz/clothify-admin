"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import {
  PlusCircle,
  X,
  Save,
  Upload,
  Loader2,
  AlertCircle,
  ImageIcon,
  Info,
} from "lucide-react";
import { db, storage } from "../firebase/config";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}

interface AboutUsData {
  storyTitle: string;
  storyText: string[];
  storyImage: string;
  teamTitle: string;
  teamDescription: string;
  teamMembers: TeamMember[];
}

export default function AboutUsForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aboutData, setAboutData] = useState<AboutUsData>({
    storyTitle: "Our Story",
    storyText: ["", "", ""],
    storyImage: "",
    teamTitle: "Meet Our Team",
    teamDescription: "",
    teamMembers: [],
  });

  const [storyImageFile, setStoryImageFile] = useState<File | null>(null);
  const [storyImagePreview, setStoryImagePreview] = useState<string>("");

  // Fetch about us data
  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const docRef = doc(db, "settings", "aboutUs");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setAboutData(docSnap.data() as AboutUsData);
          setStoryImagePreview(docSnap.data().storyImage || "");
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

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage(null);

    try {
      let storyImageUrl = aboutData.storyImage;

      // Upload story image if changed
      if (storyImageFile) {
        const storageRef = ref(storage, `about-us/story-${Date.now()}`);
        await uploadBytes(storageRef, storyImageFile);
        storyImageUrl = await getDownloadURL(storageRef);
      }

      // Save to Firestore
      await setDoc(doc(db, "settings", "aboutUs"), {
        ...aboutData,
        storyImage: storyImageUrl,
      });

      setSuccessMessage("About Us page updated successfully!");
    } catch (error) {
      console.error("Error saving about us data:", error);
      setErrorMessage("Failed to update About Us page. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading about us form...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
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
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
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

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-4">
          <Info className="h-5 w-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Edit About Us Page</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Our Story Section */}
          <div className="space-y-6">
            <div>
              <h3 className="text-md font-medium text-gray-700 border-b border-gray-200 pb-2">
                Our Story Section
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <Label
                  htmlFor="storyTitle"
                  className="text-sm font-medium text-gray-700"
                >
                  Section Title
                </Label>
                <Input
                  id="storyTitle"
                  value={aboutData.storyTitle}
                  onChange={(e) =>
                    setAboutData({ ...aboutData, storyTitle: e.target.value })
                  }
                  placeholder="Our Story"
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700">
                  Story Paragraphs
                </Label>
                {aboutData.storyText.map((text, index) => (
                  <div key={index} className="flex gap-3 mt-2">
                    <Textarea
                      value={text}
                      onChange={(e) =>
                        handleStoryTextChange(index, e.target.value)
                      }
                      placeholder={`Paragraph ${index + 1}`}
                      className="min-h-[100px] resize-y"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => removeStoryParagraph(index)}
                      className="flex-shrink-0 h-10 w-10"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addStoryParagraph}
                  className="mt-2"
                >
                  <PlusCircle className="h-4 w-4 mr-2" /> Add Paragraph
                </Button>
              </div>

              <div>
                <Label
                  htmlFor="storyImage"
                  className="text-sm font-medium text-gray-700"
                >
                  Story Image
                </Label>
                <div className="mt-2">
                  {storyImagePreview ? (
                    <div className="relative rounded-md overflow-hidden bg-gray-100 border border-gray-200">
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
                    <div className="border-2 border-dashed border-gray-300 rounded-md p-12 text-center">
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="mt-4">
                        <label className="cursor-pointer inline-flex items-center justify-center rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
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

          {/* Team Section */}
          <div className="space-y-6 pt-6 border-t border-gray-200">
            <div>
              <h3 className="text-md font-medium text-gray-700 border-b border-gray-200 pb-2">
                Team Section
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <Label
                  htmlFor="teamTitle"
                  className="text-sm font-medium text-gray-700"
                >
                  Section Title
                </Label>
                <Input
                  id="teamTitle"
                  value={aboutData.teamTitle}
                  onChange={(e) =>
                    setAboutData({ ...aboutData, teamTitle: e.target.value })
                  }
                  placeholder="Meet Our Team"
                  className="mt-1"
                />
              </div>

              <div>
                <Label
                  htmlFor="teamDescription"
                  className="text-sm font-medium text-gray-700"
                >
                  Team Description
                </Label>
                <Textarea
                  id="teamDescription"
                  value={aboutData.teamDescription}
                  onChange={(e) =>
                    setAboutData({
                      ...aboutData,
                      teamDescription: e.target.value,
                    })
                  }
                  placeholder="The dedicated professionals behind our company..."
                  className="mt-1"
                />
              </div>
            </div>

            {/* Team Members */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium text-gray-700">
                  Team Members
                </Label>
                <Button
                  type="button"
                  onClick={addTeamMember}
                  variant="outline"
                  size="sm"
                >
                  <PlusCircle className="h-4 w-4 mr-2" /> Add Team Member
                </Button>
              </div>

              {aboutData.teamMembers.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-md p-6 text-center">
                  <p className="text-gray-500">No team members added yet.</p>
                  <Button
                    type="button"
                    onClick={addTeamMember}
                    variant="outline"
                    className="mt-3"
                  >
                    <PlusCircle className="h-4 w-4 mr-2" /> Add Your First Team
                    Member
                  </Button>
                </div>
              ) : (
                aboutData.teamMembers.map((member, index) => (
                  <div
                    key={member.id}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 relative"
                  >
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-3 right-3 h-8 w-8"
                      onClick={() => removeTeamMember(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">
                            Name
                          </Label>
                          <Input
                            value={member.name}
                            onChange={(e) =>
                              updateTeamMember(index, "name", e.target.value)
                            }
                            placeholder="Team member name"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label className="text-sm font-medium text-gray-700">
                            Role/Position
                          </Label>
                          <Input
                            value={member.role}
                            onChange={(e) =>
                              updateTeamMember(index, "role", e.target.value)
                            }
                            placeholder="e.g. CEO, Designer"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label className="text-sm font-medium text-gray-700">
                            Bio
                          </Label>
                          <Textarea
                            value={member.bio}
                            onChange={(e) =>
                              updateTeamMember(index, "bio", e.target.value)
                            }
                            placeholder="A short biography"
                            className="mt-1 resize-y"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700">
                          Profile Image
                        </Label>
                        <div className="mt-1">
                          {member.image ? (
                            <div className="relative rounded-md overflow-hidden bg-gray-100 border border-gray-200">
                              <img
                                src={member.image || "/placeholder.svg"}
                                alt={`${member.name || "Team member"}`}
                                className="object-cover w-full h-64"
                              />
                              <div className="absolute bottom-2 right-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="bg-white"
                                  onClick={() =>
                                    document
                                      .getElementById(`member-image-${index}`)
                                      ?.click()
                                  }
                                >
                                  <Upload className="h-4 w-4 mr-1.5" /> Change
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="border-2 border-dashed border-gray-300 rounded-md p-12 text-center h-64 flex flex-col items-center justify-center">
                              <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                              <div className="mt-4">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() =>
                                    document
                                      .getElementById(`member-image-${index}`)
                                      ?.click()
                                  }
                                >
                                  <Upload className="h-4 w-4 mr-2" /> Upload
                                  Image
                                </Button>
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

          <div className="pt-6 border-t border-gray-200 flex justify-end">
            <Button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" /> Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
