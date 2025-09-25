import React, { useState, useEffect, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { HeroScene } from './HeroScene';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import api from '../utils/api';
import { 
  MapPin, 
  Users, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle,
  Clock,
  ArrowRight,
  Shield,
  Camera,
  Globe,
  Star,
  Zap,
  Heart,
  Eye,
  BarChart3,
  Smartphone
} from 'lucide-react';
import { motion } from 'framer-motion';

const HomeNew = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalIssues: 0,
    resolvedIssues: 0,
    inProgressIssues: 0,
    activeUsers: 0,
    recentIssues: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/issues/public');
        setStats(response.data.stats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const features = [
    {
      icon: MapPin,
      title: "Interactive Mapping",
      description: "Precise location tracking with advanced mapping technology for accurate issue reporting.",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      icon: Camera,
      title: "Visual Evidence",
      description: "Upload high-quality photos and videos to provide clear evidence of reported issues.",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      icon: TrendingUp,
      title: "Community Voting",
      description: "Democratic prioritization through community upvoting and engagement metrics.",
      gradient: "from-green-500 to-emerald-500",
    },
    {
      icon: Shield,
      title: "Admin Management",
      description: "Powerful administrative tools for efficient issue tracking and resolution.",
      gradient: "from-orange-500 to-red-500",
    },
    {
      icon: Zap,
      title: "Real-time Updates",
      description: "Instant notifications and live status updates on all reported issues.",
      gradient: "from-yellow-500 to-orange-500",
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      description: "Comprehensive insights and reporting tools for community impact analysis.",
      gradient: "from-indigo-500 to-purple-500",
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Community Leader",
      content: "This platform has revolutionized how our neighborhood addresses civic issues. Response times have improved dramatically!",
      avatar: "SJ"
    },
    {
      name: "Mike Chen",
      role: "City Council Member",
      content: "The transparency and efficiency this brings to municipal operations is incredible. Citizens are more engaged than ever.",
      avatar: "MC"
    },
    {
      name: "Dr. Emily Rodriguez",
      role: "Urban Planner",
      content: "The data insights help us make better decisions for city planning and resource allocation.",
      avatar: "ER"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-lg">
        <div className="flex items-center justify-between p-6 max-w-7xl mx-auto">
          <div className="flex items-center space-x-2">
            <MapPin className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-black dark:text-white drop-shadow-sm">
              NagarConnect
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="backdrop-blur-sm bg-white/10 rounded-full p-1">
              <ThemeToggle />
            </div>
            <Button variant="outline" className="backdrop-blur-sm bg-white/10 border-white/30 hover:bg-white/20" asChild>
              <Link to="/login">Sign In</Link>
            </Button>
            <Button className="backdrop-blur-sm shadow-lg" asChild>
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section with 3D Scene */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Enhanced 3D Background Scene with gradient blur */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-black/30 backdrop-blur-sm"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
          <Suspense fallback={
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center backdrop-blur-sm">
              <div className="text-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-lg text-muted-foreground">Loading experience...</p>
              </div>
            </div>
          }>
            <div className="filter blur-[3px] scale-105">
              <HeroScene />
            </div>
          </Suspense>
        </div>
        
        {/* Hero Content without border container */}
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-6xl md:text-8xl font-bold mb-6 text-black drop-shadow-2xl">
              NagarConnect
            </h1>
            <p className="text-xl md:text-2xl text-white/95 mb-8 max-w-2xl mx-auto drop-shadow-lg font-medium backdrop-blur-sm bg-black/20 rounded-xl p-4">
              Empowering communities through technology. Report, track, and resolve civic issues together in a transparent, efficient way.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" className="text-lg px-8 py-3 shadow-lg backdrop-blur-sm" asChild>
                <Link to="/signup" className="flex items-center space-x-2">
                  <span>Start Reporting</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-3 shadow-lg bg-white/20 backdrop-blur-md border-white/30" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-purple-50/30 to-cyan-50/40 dark:from-blue-950/30 dark:to-purple-950/30 backdrop-blur-md"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-black dark:text-white drop-shadow-lg bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Community Impact</h2>
            <p className="text-xl text-black/80 dark:text-white/80 backdrop-blur-sm bg-white/10 rounded-lg p-3 inline-block">See how our platform is making a real difference</p>
          </motion.div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 animate-pulse shadow-xl">
                  <div className="h-12 bg-white/30 rounded mb-4"></div>
                  <div className="h-8 bg-white/30 rounded mb-2"></div>
                  <div className="h-4 bg-white/30 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-4 gap-8"
            >
              {[
                { icon: AlertCircle, label: "Total Issues", value: stats.totalIssues, color: "text-blue-600" },
                { icon: CheckCircle, label: "Resolved", value: stats.resolvedIssues, color: "text-green-600" },
                { icon: Clock, label: "In Progress", value: stats.inProgressIssues, color: "text-yellow-600" },
                { icon: Users, label: "Active Users", value: stats.activeUsers, color: "text-purple-600" }
              ].map((stat, index) => (
                <motion.div key={index} variants={itemVariants}>
                  <div className="bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl hover:from-white/30 hover:to-white/20 transition-all duration-300 hover:scale-105 p-6 text-center">
                    <stat.icon className={`w-12 h-12 mx-auto mb-4 ${stat.color} drop-shadow-sm`} />
                    <h3 className="text-3xl font-bold mb-2 text-black dark:text-white">{stat.value.toLocaleString()}</h3>
                    <p className="text-black/70 dark:text-white/70 font-medium">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50/40 via-blue-50/30 to-cyan-50/40 dark:from-purple-950/30 dark:to-blue-950/30 backdrop-blur-md"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-black dark:text-white drop-shadow-lg bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Powerful Features</h2>
            <p className="text-xl text-black/80 dark:text-white/80 max-w-2xl mx-auto backdrop-blur-sm bg-white/10 rounded-lg p-3">
              Everything you need to create positive change in your community
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div key={index} variants={itemVariants}>
                <div className="h-full bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl hover:from-white/30 hover:to-white/20 transition-all duration-300 group hover:scale-105 p-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.gradient} p-4 mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-black dark:text-white">{feature.title}</h3>
                  <p className="text-base leading-relaxed text-black/70 dark:text-white/70">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/40 via-blue-50/30 to-teal-50/40 dark:from-green-950/30 dark:to-blue-950/30 backdrop-blur-md"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-black dark:text-white drop-shadow-lg bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">What People Say</h2>
            <p className="text-xl text-black/80 dark:text-white/80 backdrop-blur-sm bg-white/10 rounded-lg p-3 inline-block">Trusted by communities worldwide</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {testimonials.map((testimonial, index) => (
              <motion.div key={index} variants={itemVariants}>
                <div className="h-full bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl hover:from-white/30 hover:to-white/20 transition-all duration-300 hover:scale-105 p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-bold text-lg mr-4 shadow-lg">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h4 className="font-semibold text-black dark:text-white">{testimonial.name}</h4>
                      <p className="text-sm text-black/60 dark:text-white/60">{testimonial.role}</p>
                    </div>
                  </div>
                  <p className="text-black/70 dark:text-white/70 italic mb-4">"{testimonial.content}"</p>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-primary/20 to-transparent backdrop-blur-md"></div>
        <div className="max-w-4xl mx-auto text-center px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-5xl font-bold mb-6 text-black dark:text-white drop-shadow-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Ready to Make a Difference?
            </h2>
            <p className="text-xl text-black/80 dark:text-white/80 mb-8 max-w-2xl mx-auto backdrop-blur-sm bg-white/10 rounded-lg p-4">
              Join thousands of citizens working together to improve their communities through technology and transparency.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" className="text-lg px-8 py-3 shadow-lg backdrop-blur-sm" asChild>
                <Link to="/signup" className="flex items-center space-x-2">
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-3 bg-white/20 backdrop-blur-md border-white/30 hover:bg-white/30 shadow-lg" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <MapPin className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg text-foreground">FixMyCity</span>
              </div>
              <p className="text-muted-foreground">
                Empowering communities through technology and transparency.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link to="/features" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link to="/api" className="hover:text-foreground transition-colors">API</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link to="/help" className="hover:text-foreground transition-colors">Help Center</Link></li>
                <li><Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link></li>
                <li><Link to="/status" className="hover:text-foreground transition-colors">Status</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link></li>
                <li><Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link></li>
                <li><Link to="/security" className="hover:text-foreground transition-colors">Security</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border/40 mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 FixMyCity. All rights reserved. Building better communities together.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomeNew;