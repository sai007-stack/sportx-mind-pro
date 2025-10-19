import { Link } from "react-router-dom";
import { Play, Target, Trophy, Brain, Video, BarChart3, Users, CheckCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Layout from "@/components/Layout";

const Index = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20"></div>
        <div className="container mx-auto px-4 lg:px-6 py-20 relative">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Train Smarter with
              <span className="block bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                AI Sports Coaching
              </span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto">
              Get personalized feedback, track your progress, and unlock your athletic potential with our AI-powered coaching platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="bg-white text-primary hover:bg-gray-100 text-lg px-8 py-4 shadow-glow">
                  Start Training
                  <Play className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-primary text-lg px-8 py-4"
                >
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Revolutionize Your Training</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Experience the future of sports coaching with our comprehensive AI-powered platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* AI Video Analysis */}
            <Card className="card-sport group">
              <CardHeader>
                <div className="bg-gradient-primary p-3 rounded-lg w-fit mb-4 group-hover:shadow-glow transition-all duration-300">
                  <Video className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">AI Video Analysis</CardTitle>
                <CardDescription className="text-base">
                  Upload your training videos and get instant AI-powered feedback on your technique and form.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Real-time motion analysis</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Voice feedback system</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Posture correction tips</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Sport Dashboards */}
            <Card className="card-sport group">
              <CardHeader>
                <div className="bg-gradient-secondary p-3 rounded-lg w-fit mb-4 group-hover:shadow-glow transition-all duration-300">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Sport Dashboards</CardTitle>
                <CardDescription className="text-base">
                  Track your progress with personalized dashboards tailored to your specific sport and goals.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">AI skill scoring (0-100)</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Progress visualization</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Training video library</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Competitions */}
            <Card className="card-sport group">
              <CardHeader>
                <div className="bg-gradient-to-br from-primary to-purple-500 p-3 rounded-lg w-fit mb-4 group-hover:shadow-glow transition-all duration-300">
                  <Calendar className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Competitions</CardTitle>
                <CardDescription className="text-base">
                  Discover and register for upcoming sports competitions at college, state, and national levels.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Event discovery</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Filter by sport & level</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Past winners showcase</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Leaderboards */}
            <Card className="card-sport group">
              <CardHeader>
                <div className="bg-gradient-to-r from-primary to-secondary p-3 rounded-lg w-fit mb-4 group-hover:shadow-glow transition-all duration-300">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Leaderboards</CardTitle>
                <CardDescription className="text-base">
                  Compete with other athletes in your sport and climb the rankings to stay motivated.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Sport-specific rankings</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Privacy controls</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                    <span className="text-sm">Performance comparison</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-muted py-20">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <Brain className="h-16 w-16 text-primary mx-auto mb-6" />
            <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Training?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of athletes who are already training smarter with AthleteX.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="btn-hero text-lg px-8 py-4">
                  Get Started Free
                  <Target className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button size="lg" variant="outline" className="text-lg px-8 py-4">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
