import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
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
  Star
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalIssues: 0,
    resolvedIssues: 0,
    activeUsers: 0,
    recentIssues: []
  });
  const [loading, setLoading] = useState(true);

  // Fetch public stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/issues/public');
        if (response.ok) {
          const data = await response.json();
          
          setStats({
            totalIssues: data.stats.totalIssues,
            resolvedIssues: data.stats.resolvedIssues,
            activeUsers: data.stats.activeUsers,
            recentIssues: data.recentIssues || []
          });
        }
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
      icon: <MapPin className="w-8 h-8 text-blue-600" />,
      title: "Interactive Maps",
      description: "View and report issues on an interactive map with precise location tracking."
    },
    {
      icon: <Camera className="w-8 h-8 text-green-600" />,
      title: "Photo Evidence",
      description: "Upload photos to provide visual evidence and help authorities understand the issue."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-purple-600" />,
      title: "Community Voting",
      description: "Upvote issues that matter to you and help prioritize community concerns."
    },
    {
      icon: <Shield className="w-8 h-8 text-orange-600" />,
      title: "Admin Dashboard",
      description: "Administrators can track, manage, and resolve issues efficiently."
    }
  ];

  const categories = [
    { name: "Potholes", icon: "🕳️", count: stats.recentIssues.filter(i => i.category === 'pothole').length },
    { name: "Street Lights", icon: "💡", count: stats.recentIssues.filter(i => i.category === 'streetlight').length },
    { name: "Garbage", icon: "🗑️", count: stats.recentIssues.filter(i => i.category === 'garbage').length },
    { name: "Water Supply", icon: "💧", count: stats.recentIssues.filter(i => i.category === 'water').length },
    { name: "Traffic", icon: "🚦", count: stats.recentIssues.filter(i => i.category === 'traffic').length },
    { name: "Other", icon: "📋", count: stats.recentIssues.filter(i => i.category === 'other').length }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="flex items-center space-x-3">
                <MapPin className="w-12 h-12 text-blue-600" />
                <h1 className="text-5xl font-bold text-gray-900">CivicReport</h1>
              </div>
            </div>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Empowering communities to report, track, and resolve civic issues. 
              Make your voice heard and help build a better neighborhood together.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              
              <Link
                to="/login"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold border-2 border-blue-600 hover:bg-blue-50 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Community Impact</h2>
            <p className="text-gray-600">See how our platform is making a difference</p>
          </div>
          
          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-6 bg-blue-50 rounded-lg">
                <AlertCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <div className="text-3xl font-bold text-gray-900 mb-2">{stats.totalIssues}</div>
                <div className="text-gray-600">Issues Reported</div>
              </div>
              
              <div className="text-center p-6 bg-green-50 rounded-lg">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <div className="text-3xl font-bold text-gray-900 mb-2">{stats.resolvedIssues}</div>
                <div className="text-gray-600">Issues Resolved</div>
              </div>
              
              <div className="text-center p-6 bg-purple-50 rounded-lg">
                <Users className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <div className="text-3xl font-bold text-gray-900 mb-2">{stats.activeUsers}</div>
                <div className="text-gray-600">Active Citizens</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-gray-600">Everything you need to report and track civic issues</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Issue Categories</h2>
            <p className="text-gray-600">Report various types of civic issues in your community</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => (
              <div key={index} className="text-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="text-3xl mb-2">{category.icon}</div>
                <h3 className="font-medium text-gray-900 text-sm">{category.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{category.count} reported</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Issues Section */}
      {stats.recentIssues.length > 0 && (
        <div className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Recent Reports</h2>
              <p className="text-gray-600">Latest issues reported by the community</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stats.recentIssues.map((issue, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{issue.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      issue.status === 'resolved' ? 'bg-green-100 text-green-800' :
                      issue.status === 'in-progress' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {issue.status}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{issue.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="capitalize">{issue.category}</span>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>{issue.upvoteCount || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <div className="bg-blue-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Make a Difference?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of citizens working together to improve their communities
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Create Account
            </Link>
            
            <Link
              to="/login"
              className="bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-800 transition-colors border-2 border-blue-500"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center items-center space-x-3 mb-4">
              <MapPin className="w-8 h-8 text-blue-400" />
              <span className="text-2xl font-bold text-white">CivicReport</span>
            </div>
            
            <p className="text-gray-400 mb-6">
              Building stronger communities through civic engagement
            </p>
            
            <div className="flex justify-center space-x-6 text-gray-400">
              <span>© 2025 CivicReport. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;