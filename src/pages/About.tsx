import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Users, Target, Zap, Mail } from "lucide-react";

const About = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-6">
              Welcome to AI Sports Coach!
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our app helps athletes and sports enthusiasts improve their skills in Football, Cricket, and Swimming by providing personalized coaching tips and feedback based on uploaded training data.
            </p>
          </div>

          {/* Key Features Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Target className="h-6 w-6 text-primary" />
                Key Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Personalized Coaching</h3>
                    <p className="text-sm text-muted-foreground">Get customized coaching tips for Football, Cricket, and Swimming</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">AI-Powered Analysis</h3>
                    <p className="text-sm text-muted-foreground">Analyze uploaded training files and provide actionable insights</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Dynamic Feedback</h3>
                    <p className="text-sm text-muted-foreground">Dynamic AI-generated prompts or fallback tips if AI is unavailable</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/50">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">User-Friendly Interface</h3>
                    <p className="text-sm text-muted-foreground">Easy-to-use interface designed for all users</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How It Works Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-2xl">How it works</CardTitle>
              <CardDescription>Simple steps to get personalized coaching feedback</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="bg-gradient-hero p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white font-bold text-xl">1</span>
                  </div>
                  <h3 className="font-semibold mb-2">Upload Training File</h3>
                  <p className="text-sm text-muted-foreground">Upload your video or data files for analysis</p>
                </div>
                
                <div className="text-center">
                  <div className="bg-gradient-hero p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white font-bold text-xl">2</span>
                  </div>
                  <h3 className="font-semibold mb-2">Select Your Sport</h3>
                  <p className="text-sm text-muted-foreground">Choose from Football, Cricket, or Swimming</p>
                </div>
                
                <div className="text-center">
                  <div className="bg-gradient-hero p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white font-bold text-xl">3</span>
                  </div>
                  <h3 className="font-semibold mb-2">Get Instant AI Feedback</h3>
                  <p className="text-sm text-muted-foreground">Receive personalized coaching insights and tips</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sports Badges */}
          <div className="text-center mb-8">
            <h3 className="text-xl font-semibold mb-4">Supported Sports</h3>
            <div className="flex flex-wrap justify-center gap-3">
              <Badge variant="outline" className="px-4 py-2 text-lg bg-gradient-to-r from-primary/10 to-secondary/10">
                🏈 Football
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-lg bg-gradient-to-r from-primary/10 to-secondary/10">
                🏏 Cricket
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-lg bg-gradient-to-r from-primary/10 to-secondary/10">
                🏊 Swimming
              </Badge>
            </div>
          </div>

          <Separator className="my-8" />

          {/* Team Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Users className="h-6 w-6 text-primary" />
                About Team AthleteX
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Developed by <span className="font-semibold text-foreground">Team AthleteX</span> - 
                passionate developers and sports enthusiasts dedicated to helping athletes reach their full potential through AI-powered coaching.
              </p>
              
              <div className="flex items-center gap-2 p-4 bg-accent/50 rounded-lg">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-sm">
                  For questions or support, contact: <span className="font-medium">[Support Email]</span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default About;