import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Ruler, Weight, Trophy, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import Layout from "@/components/Layout";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const sports = [
  "Cricket",
  "Football",
  "Basketball",
  "Tennis",
  "Athletics",
  "Swimming",
  "Badminton",
  "Hockey",
  "Baseball",
  "Golf",
  "Other"
];

const ProfileSetup = () => {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    height: "",
    weight: "",
    sport: "",
    isPublic: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.age || !formData.height || !formData.weight || !formData.sport) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Validation
    const age = parseInt(formData.age);
    const height = parseFloat(formData.height);
    const weight = parseFloat(formData.weight);

    if (age < 5 || age > 100) {
      toast({
        title: "Invalid Age",
        description: "Please enter a valid age between 5 and 100.",
        variant: "destructive",
      });
      return;
    }

    if (height < 50 || height > 300) {
      toast({
        title: "Invalid Height",
        description: "Please enter a valid height between 50 and 300 cm.",
        variant: "destructive",
      });
      return;
    }

    if (weight < 10 || weight > 500) {
      toast({
        title: "Invalid Weight",
        description: "Please enter a valid weight between 10 and 500 kg.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate profile creation
    setTimeout(async () => {
      toast({
        title: "Profile Created!",
        description: `Welcome to AthleteX! Your ${formData.sport} profile is ready.`,
      });
      
      // Check user role to route correctly
      const { data: { user } } = await supabase.auth.getUser();
      const userRole = user?.user_metadata?.role;
      navigate(userRole === "Coach" ? "/coach-dashboard" : "/dashboard");
      setIsLoading(false);
    }, 1000);
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl w-full">
          <Card className="card-sport">
            <CardHeader className="text-center">
              <div className="bg-gradient-primary p-4 rounded-full w-fit mx-auto mb-4">
                <User className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-3xl font-bold">Complete Your Profile</CardTitle>
              <CardDescription className="text-base">
                Help us personalize your training experience
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name Field */}
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      required
                    />
                  </div>

                  {/* Age Field */}
                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Your age"
                      min="5"
                      max="100"
                      value={formData.age}
                      onChange={(e) => handleInputChange("age", e.target.value)}
                      required
                    />
                  </div>

                  {/* Height Field */}
                  <div className="space-y-2">
                    <Label htmlFor="height">Height (cm) *</Label>
                    <div className="relative">
                      <Input
                        id="height"
                        type="number"
                        placeholder="Height in cm"
                        min="50"
                        max="300"
                        step="0.1"
                        value={formData.height}
                        onChange={(e) => handleInputChange("height", e.target.value)}
                        required
                      />
                      <Ruler className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  {/* Weight Field */}
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg) *</Label>
                    <div className="relative">
                      <Input
                        id="weight"
                        type="number"
                        placeholder="Weight in kg"
                        min="10"
                        max="500"
                        step="0.1"
                        value={formData.weight}
                        onChange={(e) => handleInputChange("weight", e.target.value)}
                        required
                      />
                      <Weight className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>

                {/* Sport Selection */}
                <div className="space-y-2">
                  <Label htmlFor="sport">Select Sport *</Label>
                  <Select value={formData.sport} onValueChange={(value) => handleInputChange("sport", value)}>
                    <SelectTrigger>
                      <div className="flex items-center">
                        <Trophy className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Choose your primary sport" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {sports.map((sport) => (
                        <SelectItem key={sport} value={sport}>
                          {sport}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Privacy Toggle */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div className="flex items-center space-x-3">
                      {formData.isPublic ? (
                        <Unlock className="h-5 w-5 text-secondary" />
                      ) : (
                        <Lock className="h-5 w-5 text-muted-foreground" />
                      )}
                      <div>
                        <h4 className="font-medium">Profile Visibility</h4>
                        <p className="text-sm text-muted-foreground">
                          {formData.isPublic 
                            ? "Your profile will be visible on leaderboards" 
                            : "Your profile will remain private"}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={formData.isPublic}
                      onCheckedChange={(checked) => handleInputChange("isPublic", checked)}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full btn-sport text-lg py-3"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating Profile..." : "Save & Continue"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ProfileSetup;