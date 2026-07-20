import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Zap, User, Settings, LogOut, ChevronDown, TrendingUp, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Fetch authentication state
  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Current session:', session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-card shadow-card border-b border-border/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="bg-gradient-hero p-2 rounded-lg shadow-sport group-hover:shadow-glow transition-all duration-300">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              AthleteX
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`font-medium transition-colors hover:text-primary ${
                isActive("/") ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={`font-medium transition-colors hover:text-primary ${
                isActive("/about") ? "text-primary" : "text-muted-foreground"
              }`}
            >
              About
            </Link>
            {user && (
              <>
                <Link
                  to="/dashboard"
                  className={`font-medium transition-colors hover:text-primary ${
                    isActive("/dashboard") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/progress"
                  className={`font-medium transition-colors hover:text-primary ${
                    isActive("/progress") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Progress
                </Link>
                <Link
                  to="/medical-ai"
                  className={`font-medium transition-colors hover:text-primary ${
                    isActive("/medical-ai") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Medical AI
                </Link>
                <Link
                  to="/competitions"
                  className={`font-medium transition-colors hover:text-primary ${
                    isActive("/competitions") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Competitions
                </Link>
                <Link
                  to="/leaderboard"
                  className={`font-medium transition-colors hover:text-primary ${
                    isActive("/leaderboard") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Leaderboard
                </Link>
              </>
            )}
          </nav>

          {/* Desktop Auth Buttons / Profile Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2 hover:bg-accent">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {(user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">
                      {user?.user_metadata?.name || user?.user_metadata?.full_name || 'Player'}
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card border-border z-50">
                  <DropdownMenuItem className="hover:bg-accent">
                    <User className="h-4 w-4 mr-2" />
                    View Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="hover:bg-accent">
                    <User className="h-4 w-4 mr-2" />
                    Edit Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="hover:bg-accent">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="hover:bg-accent text-destructive hover:text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" className="hover:bg-primary hover:text-primary-foreground">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button className="btn-sport">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 hover:bg-accent rounded-lg transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-card border-t border-border/50 py-4">
            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                  isActive("/") ? "text-primary bg-accent" : "text-muted-foreground"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/about"
                className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                  isActive("/about") ? "text-primary bg-accent" : "text-muted-foreground"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              {user && (
                <>
                  <Link
                    to="/dashboard"
                    className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                      isActive("/dashboard") ? "text-primary bg-accent" : "text-muted-foreground"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/progress"
                    className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                      isActive("/progress") ? "text-primary bg-accent" : "text-muted-foreground"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Progress
                  </Link>
                  <Link
                    to="/medical-ai"
                    className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                      isActive("/medical-ai") ? "text-primary bg-accent" : "text-muted-foreground"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Medical AI
                  </Link>
                  <Link
                    to="/competitions"
                    className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                      isActive("/competitions") ? "text-primary bg-accent" : "text-muted-foreground"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Competitions
                  </Link>
                  <Link
                    to="/leaderboard"
                    className={`font-medium py-2 px-4 rounded-lg transition-colors hover:bg-accent ${
                      isActive("/leaderboard") ? "text-primary bg-accent" : "text-muted-foreground"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Leaderboard
                  </Link>
                </>
              )}
              <div className="flex flex-col space-y-2 px-4 pt-4 border-t border-border/50">
                {user ? (
                  <>
                    <div className="flex items-center space-x-3 py-2 px-2">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user?.user_metadata?.avatar_url} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {(user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">
                          {user?.user_metadata?.name || user?.user_metadata?.full_name || 'Player'}
                        </p>
                        <p className="text-sm text-muted-foreground">{user?.email}</p>
                      </div>
                    </div>
                    <Button variant="ghost" className="w-full justify-start hover:bg-accent" onClick={() => setIsMenuOpen(false)}>
                      <User className="h-4 w-4 mr-2" />
                      View Profile
                    </Button>
                    <Button variant="ghost" className="w-full justify-start hover:bg-accent" onClick={() => setIsMenuOpen(false)}>
                      <User className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                    <Button variant="ghost" className="w-full justify-start hover:bg-accent" onClick={() => setIsMenuOpen(false)}>
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start hover:bg-accent text-destructive hover:text-destructive" 
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="outline" className="w-full hover:bg-primary hover:text-primary-foreground">
                        Login
                      </Button>
                    </Link>
                    <Link to="/signup" onClick={() => setIsMenuOpen(false)}>
                      <Button className="w-full btn-sport">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;