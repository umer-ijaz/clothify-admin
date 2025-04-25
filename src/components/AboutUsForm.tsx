"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { PlusCircle, X, Save, Upload } from "lucide-react";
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
  const [aboutData, setAboutData] = useState<AboutUsData>({
    storyTitle: "Our Story",
    storyText: ["", "", ""],
    storyImage: "",
    teamTitle: "Meet Our Team",
    teamDescription: "",
    teamMembers: []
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
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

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
      storyText: [...aboutData.storyText, ""]
    });
  };

  // Remove a story paragraph
  const removeStoryParagraph = (index: number) => {
    const newTexts = [...aboutData.storyText];
    newTexts.splice(index, 1);
    setAboutData({ ...aboutData, storyText: newTexts });
  };

  // Handle team member image upload
  const handleTeamMemberImageChange = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      try {
        const storageRef = ref(storage, `about-us/team-${Date.now()}-${file.name}`);
        await uploadBytes(storageRef, file);
        const imageUrl = await getDownloadURL(storageRef);
        
        const newMembers = [...aboutData.teamMembers];
        newMembers[index] = { ...newMembers[index], image: imageUrl };
        setAboutData({ ...aboutData, teamMembers: newMembers });
      } catch (error) {
        console.error("Error uploading team member image:", error);
      }
    }
  };

  // Add team member
  const addTeamMember = () => {
    setAboutData({
      ...aboutData,
      teamMembers: [
        ...aboutData.teamMembers,
        { id: Date.now().toString(), name: "", role: "", bio: "", image: "" }
      ]
    });
  };

  // Remove team member
  const removeTeamMember = (index: number) => {
    const newMembers = [...aboutData.teamMembers];
    newMembers.splice(index, 1);
    setAboutData({ ...aboutData, teamMembers: newMembers });
  };

  // Update team member data
  const updateTeamMember = (index: number, field: keyof TeamMember, value: string) => {
    const newMembers = [...aboutData.teamMembers];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setAboutData({ ...aboutData, teamMembers: newMembers });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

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

      alert("About Us page updated successfully!");
    } catch (error) {
      console.error("Error saving about us data:", error);
      alert("Failed to update About Us page. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-blue-500 border-blue-200 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4">Loading About Us data...</p>
        </div>
      </div>
    );
  }

  return (
    <Card className="max-w-5xl mx-auto mb-10">
      <CardHeader>
        <CardTitle className="text-2xl">Edit About Us Page</CardTitle>
        <CardDescription>
          Update the content that appears on your About Us page
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Our Story Section */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium border-b pb-2">Our Story Section</h3>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="storyTitle">Section Title</Label>
                <Input 
                  id="storyTitle"
                  value={aboutData.storyTitle}
                  onChange={(e) => setAboutData({...aboutData, storyTitle: e.target.value})}
                  placeholder="Our Story"
                />
              </div>

              <div>
                <Label>Story Paragraphs</Label>
                {aboutData.storyText.map((text, index) => (
                  <div key={index} className="flex gap-3 mt-2">
                    <Textarea
                      value={text}
                      onChange={(e) => handleStoryTextChange(index, e.target.value)}
                      placeholder={`Paragraph ${index + 1}`}
                      className="min-h-[100px]"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => removeStoryParagraph(index)}
                      className="flex-shrink-0"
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
                <Label htmlFor="storyImage">Story Image</Label>
                <div className="mt-1 flex items-center">
                  {storyImagePreview && (
                    <div className="relative w-40 h-40 mr-4">
                      <img
                        src={storyImagePreview}
                        alt="Story preview"
                        className="object-cover w-full h-full rounded-md"
                      />
                    </div>
                  )}
                  <label className="cursor-pointer bg-white border rounded-md px-4 py-2 text-sm">
                    <input
                      type="file"
                      id="storyImage"
                      accept="image/*"
                      className="hidden"
                      onChange={handleStoryImageChange}
                    />
                    <Upload className="w-4 h-4 inline mr-1" /> 
                    {storyImagePreview ? "Change Image" : "Upload Image"}
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Team Section */}
          <div className="space-y-6 pt-6 border-t">
            <div>
              <h3 className="text-lg font-medium border-b pb-2">Team Section</h3>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="teamTitle">Section Title</Label>
                <Input 
                  id="teamTitle"
                  value={aboutData.teamTitle}
                  onChange={(e) => setAboutData({...aboutData, teamTitle: e.target.value})}
                  placeholder="Meet Our Team"
                />
              </div>

              <div>
                <Label htmlFor="teamDescription">Team Description</Label>
                <Textarea 
                  id="teamDescription"
                  value={aboutData.teamDescription}
                  onChange={(e) => setAboutData({...aboutData, teamDescription: e.target.value})}
                  placeholder="The dedicated professionals behind our company..."
                />
              </div>
            </div>

            {/* Team Members */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Team Members</Label>
                <Button
                  type="button"
                  onClick={addTeamMember}
                  variant="outline"
                  size="sm"
                >
                  <PlusCircle className="h-4 w-4 mr-2" /> Add Team Member
                </Button>
              </div>

              {aboutData.teamMembers.map((member, index) => (
                <Card key={member.id} className="p-4 relative">
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={() => removeTeamMember(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="space-y-4">
                      <div>
                        <Label>Name</Label>
                        <Input 
                          value={member.name}
                          onChange={(e) => updateTeamMember(index, 'name', e.target.value)}
                          placeholder="Team member name"
                        />
                      </div>
                      
                      <div>
                        <Label>Role/Position</Label>
                        <Input 
                          value={member.role}
                          onChange={(e) => updateTeamMember(index, 'role', e.target.value)}
                          placeholder="e.g. CEO, Designer"
                        />
                      </div>
                      
                      <div>
                        <Label>Bio</Label>
                        <Textarea 
                          value={member.bio}
                          onChange={(e) => updateTeamMember(index, 'bio', e.target.value)}
                          placeholder="A short biography"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>Profile Image</Label>
                      <div className="mt-1">
                        {member.image ? (
                          <div className="relative w-full h-64">
                            <img
                              src={member.image}
                              alt={`${member.name || 'Team member'}`}
                              className="object-cover w-full h-full rounded-md"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="absolute bottom-2 right-2"
                              onClick={() => document.getElementById(`member-image-${index}`)?.click()}
                            >
                              Change Image
                            </Button>
                          </div>
                        ) : (
                          <div className="border-2 border-dashed border-gray-300 rounded-md p-12 text-center">
                            <Upload className="mx-auto h-12 w-12 text-gray-400" />
                            <div className="mt-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => document.getElementById(`member-image-${index}`)?.click()}
                              >
                                Upload Image
                              </Button>
                            </div>
                          </div>
                        )}
                        <input
                          id={`member-image-${index}`}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleTeamMemberImageChange(e, index)}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <CardFooter className="flex justify-end pt-6 px-0">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </CardFooter>
        </form>
      </CardContent>
    </Card>
  );
}