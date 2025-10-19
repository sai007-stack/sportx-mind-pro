import { useState, useEffect } from "react";
import { Calendar, MapPin, Trophy, ExternalLink, Filter } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

interface Competition {
  id: string;
  name: string;
  sport_type: string;
  level: string;
  location: string;
  competition_date: string;
  registration_link: string | null;
  description: string | null;
  prize_details: string | null;
  past_winners: any;
  image_url: string | null;
}

const Competitions = () => {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [filteredCompetitions, setFilteredCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("upcoming");

  useEffect(() => {
    fetchCompetitions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [competitions, sportFilter, levelFilter, activeTab]);

  const fetchCompetitions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("competitions")
      .select("*")
      .order("competition_date", { ascending: true });

    if (error) {
      console.error("Error fetching competitions:", error);
    } else {
      setCompetitions(data || []);
    }
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...competitions];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter by upcoming/past
    if (activeTab === "upcoming") {
      filtered = filtered.filter(comp => new Date(comp.competition_date) >= today);
    } else {
      filtered = filtered.filter(comp => new Date(comp.competition_date) < today);
    }

    // Filter by sport
    if (sportFilter !== "all") {
      filtered = filtered.filter(comp => comp.sport_type === sportFilter);
    }

    // Filter by level
    if (levelFilter !== "all") {
      filtered = filtered.filter(comp => comp.level === levelFilter);
    }

    setFilteredCompetitions(filtered);
  };

  const predefinedSports = [
    "Football",
    "Swimming",
    "Cricket",
    "Basketball",
    "Tennis",
    "Running",
    "Cycling",
    "Soccer",
    "Volleyball",
    "Baseball"
  ];

  const getLevelBadgeVariant = (level: string) => {
    switch (level) {
      case "college": return "default";
      case "state": return "secondary";
      case "national": return "destructive";
      case "international": return "outline";
      default: return "default";
    }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-hero py-16">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="text-center text-white">
            <Trophy className="h-16 w-16 mx-auto mb-4" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Competitions</h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Discover and participate in sports competitions at all levels
            </p>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 bg-muted">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">Filters:</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Select value={sportFilter} onValueChange={setSportFilter}>
                <SelectTrigger className="w-full sm:w-[200px] bg-card">
                  <SelectValue placeholder="All Sports" />
                </SelectTrigger>
                <SelectContent className="bg-card z-50">
                  <SelectItem value="all">All Sports</SelectItem>
                  {predefinedSports.map(sport => (
                    <SelectItem key={sport} value={sport}>{sport}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-full sm:w-[200px] bg-card">
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent className="bg-card z-50">
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="college">College</SelectItem>
                  <SelectItem value="state">State</SelectItem>
                  <SelectItem value="national">National</SelectItem>
                  <SelectItem value="international">International</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Competitions List */}
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full md:w-[400px] grid-cols-2 mx-auto mb-8">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="past">Past Events</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="mt-0">
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading competitions...</p>
                </div>
              ) : filteredCompetitions.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">No upcoming competitions found</p>
                  <p className="text-muted-foreground text-sm mt-2">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCompetitions.map(competition => (
                    <Card key={competition.id} className="card-sport group">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant={getLevelBadgeVariant(competition.level)} className="capitalize">
                            {competition.level}
                          </Badge>
                          <Badge variant="outline">{competition.sport_type}</Badge>
                        </div>
                        <CardTitle className="text-xl group-hover:text-primary transition-colors">
                          {competition.name}
                        </CardTitle>
                        <CardDescription>{competition.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2 text-primary" />
                          {format(new Date(competition.competition_date), "PPP")}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2 text-secondary" />
                          {competition.location}
                        </div>
                        {competition.prize_details && (
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Trophy className="h-4 w-4 mr-2 text-yellow-500" />
                            {competition.prize_details}
                          </div>
                        )}
                        {competition.registration_link && (
                          <Button 
                            className="w-full btn-sport" 
                            asChild
                          >
                            <a 
                              href={competition.registration_link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center justify-center"
                            >
                              Register Now
                              <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past" className="mt-0">
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading past events...</p>
                </div>
              ) : filteredCompetitions.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">No past competitions found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCompetitions.map(competition => (
                    <Card key={competition.id} className="card-sport opacity-90">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant={getLevelBadgeVariant(competition.level)} className="capitalize">
                            {competition.level}
                          </Badge>
                          <Badge variant="outline">{competition.sport_type}</Badge>
                        </div>
                        <CardTitle className="text-xl">{competition.name}</CardTitle>
                        <CardDescription>{competition.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          {format(new Date(competition.competition_date), "PPP")}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {competition.location}
                        </div>
                        {competition.past_winners && Array.isArray(competition.past_winners) && competition.past_winners.length > 0 && (
                          <div className="pt-4 border-t">
                            <p className="text-sm font-semibold mb-2 flex items-center">
                              <Trophy className="h-4 w-4 mr-2 text-yellow-500" />
                              Winners:
                            </p>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {competition.past_winners.map((winner: any, idx: number) => (
                                <li key={idx}>
                                  {idx + 1}. {winner.name || winner}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
};

export default Competitions;
