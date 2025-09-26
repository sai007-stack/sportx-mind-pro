import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Target, BarChart, Users } from "lucide-react";

const About = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-hero p-4 rounded-full shadow-sport">
                <Zap className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Welcome to AI Sports Coach!
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Our app helps athletes and sports enthusiasts improve their skills in Football, Cricket, and Swimming 
              by providing personalized coaching tips and feedback based on uploaded training data.
            </p>
          </div>

          {/* Key Features */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle className="text-2xl text-center mb-6">Key Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start gap-4 p-4 rounded-lg bg-accent/20">
                  <Target className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-2">Personalized Coaching Tips</h3>
                    <p className="text-muted-foreground">
                      Get tailored advice for Football, Cricket, and Swimming based on your performance data
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-accent/20">
                  <BarChart className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-2">Analyze Training Files</h3>
                    <p className="text-muted-foreground">
                      Upload your training files and get actionable insights to improve your performance
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-accent/20">
                  <Zap className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-2">Dynamic AI-Generated Prompts</h3>
                    <p className="text-muted-foreground">
                      Smart AI feedback with fallback tips available even when AI is unavailable
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg bg-accent/20">
                  <Users className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-2">Easy-to-Use Interface</h3>
                    <p className="text-muted-foreground">
                      Designed for all users with intuitive navigation and clear feedback systems
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How it Works */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle className="text-2xl text-center mb-6">How it Works</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="flex flex-col md:flex-row items-center justify-center gap-8 max-w-3xl mx-auto">
                <div className="flex flex-col items-center">
                  <div className="bg-primary/10 p-6 rounded-full mb-4">
                    <span className="text-2xl font-bold text-primary">1</span>
                  </div>
                  <p className="font-medium">Upload your training file</p>
                </div>
                <div className="hidden md:block text-primary">
                  <span className="text-2xl">→</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="bg-primary/10 p-6 rounded-full mb-4">
                    <span className="text-2xl font-bold text-primary">2</span>
                  </div>
                  <p className="font-medium">Select your sport</p>
                </div>
                <div className="hidden md:block text-primary">
                  <span className="text-2xl">→</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="bg-primary/10 p-6 rounded-full mb-4">
                    <span className="text-2xl font-bold text-primary">3</span>
                  </div>
                  <p className="font-medium">Get instant AI feedback</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sports Supported */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle className="text-2xl text-center mb-6">Sports We Support</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center gap-4 flex-wrap">
                <Badge variant="default" className="px-6 py-2 text-lg">
                  Football
                </Badge>
                <Badge variant="secondary" className="px-6 py-2 text-lg">
                  Cricket
                </Badge>
                <Badge variant="outline" className="px-6 py-2 text-lg">
                  Swimming
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Team Credit */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Developed by Team AthleteX
            </h2>
            <p className="text-muted-foreground">
              For questions or support, contact: [support@athletex.com]
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default About;