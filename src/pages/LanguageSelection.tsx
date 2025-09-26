import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Layout from "@/components/Layout";
import { useToast } from "@/hooks/use-toast";

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "hi", name: "हिंदी (Hindi)", flag: "🇮🇳" },
  { code: "te", name: "తెలుగు (Telugu)", flag: "🇮🇳" },
  { code: "ta", name: "தமிழ் (Tamil)", flag: "🇮🇳" },
  { code: "bn", name: "বাংলা (Bengali)", flag: "🇧🇩" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "pt", name: "Português", flag: "🇧🇷" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
];

const LanguageSelection = () => {
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLanguageSelect = (languageCode: string) => {
    setSelectedLanguage(languageCode);
  };

  const handleContinue = () => {
    if (!selectedLanguage) {
      toast({
        title: "Please Select a Language",
        description: "Choose your preferred language to continue.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate language setting
    setTimeout(() => {
      const selectedLang = languages.find(lang => lang.code === selectedLanguage);
      toast({
        title: "Language Set!",
        description: `${selectedLang?.name} has been set as your preferred language.`,
      });
      
      navigate("/profile-setup");
      setIsLoading(false);
    }, 500);
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl w-full">
          <Card className="card-sport">
            <CardHeader className="text-center">
              <div className="bg-gradient-primary p-4 rounded-full w-fit mx-auto mb-4">
                <Globe className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-3xl font-bold">Choose Your Language</CardTitle>
              <CardDescription className="text-base">
                Select your preferred language for the best experience
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                {languages.map((language) => (
                  <div
                    key={language.code}
                    className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 hover:scale-105 ${
                      selectedLanguage === language.code
                        ? "border-primary bg-primary/5 shadow-sport"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleLanguageSelect(language.code)}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-2">{language.flag}</div>
                      <p className="font-medium text-sm">{language.name}</p>
                    </div>
                    {selectedLanguage === language.code && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-center">
                <Button 
                  onClick={handleContinue}
                  className="btn-sport px-8 py-3 text-lg"
                  disabled={isLoading}
                >
                  {isLoading ? "Setting Language..." : "Continue"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default LanguageSelection;