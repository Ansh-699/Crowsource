import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import Map from './Map';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  TrendingUp, 
  Edit3, 
  CheckCircle,
  Clock,
  AlertCircle,
  Heart,
  ThumbsUp,
  Settings,
  Camera,
  Globe,
  Share2,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [hasUpvoted, setHasUpvoted] = useState(false);

  // Fetch issue details
  const fetchIssue = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/issues/${id}`);
      const issueData = response.data.data;
      setIssue(issueData);
      
      // Check if current user has upvoted
      setHasUpvoted(issueData.upvotes.some(upvote => upvote._id === user._id));
      setError('');
    } catch (err) {
      console.error('Error fetching issue:', err);
      setError('Failed to load issue details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssue();
  }, [id]);

  // Handle upvote toggle
  const handleUpvote = async () => {
    try {
      setUpdating(true);
      const response = await api.post(`/issues/${id}/upvote`);
      
      if (response.data.success) {
        setHasUpvoted(response.data.data.hasUpvoted);
        // Update the issue's upvote count
        setIssue(prev => ({
          ...prev,
          upvoteCount: response.data.data.upvoteCount
        }));
      }
    } catch (err) {
      console.error('Error toggling upvote:', err);
      setError('Failed to update upvote');
    } finally {
      setUpdating(false);
    }
  };

  // Handle status update (admin only)
  const handleStatusUpdate = async (newStatus) => {
    try {
      setUpdating(true);
      const response = await api.patch(`/issues/${id}`, { status: newStatus });
      
      if (response.data.success) {
        setIssue(response.data.data);
        setError('');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update issue status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="w-5 h-5" />;
      case 'in-progress':
        return <Clock className="w-5 h-5" />;
      case 'resolved':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'destructive';
      case 'in-progress':
        return 'default';
      case 'resolved':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'open':
        return 'destructive';
      case 'in-progress':
        return 'default';
      case 'resolved':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading issue details...</p>
        </motion.div>
      </div>
    );
  }

  if (error && !issue) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6"
        >
          <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Error Loading Issue</h2>
            <p className="text-muted-foreground">{error}</p>
          </div>
          <Button
            onClick={() => navigate('/dashboard')}
            className="mt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  if (!issue) return null;

  const isOwner = issue.reporter._id === user._id;
  const isAdmin = user.role === 'admin';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-background"
    >
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="shrink-0"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold">Issue Details</h1>
              <p className="text-muted-foreground">View and manage community-reported issues</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6"
            >
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Issue Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 space-y-2">
                      <CardTitle className="text-2xl">{issue.title}</CardTitle>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <User className="w-4 h-4" />
                          <span>Reported by {issue.reporter.name}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span className="capitalize">{issue.category}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant={getStatusVariant(issue.status)} className="shrink-0">
                      {getStatusIcon(issue.status)}
                      <span className="ml-1 capitalize">{issue.status}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-foreground leading-relaxed">{issue.description}</p>
                  
                  {issue.location.address && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="flex items-start space-x-2">
                        <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                        <div>
                          <p className="font-medium text-sm">Location</p>
                          <p className="text-muted-foreground text-sm">{issue.location.address}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Photos */}
            {issue.photos && issue.photos.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Camera className="w-5 h-5" />
                      <span>Photos ({issue.photos.length})</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {issue.photos.map((photo, index) => (
                        <motion.img
                          key={index}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.1 * index }}
                          src={photo.path}
                          alt={`Issue photo ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg border bg-muted hover:scale-105 transition-transform cursor-pointer"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Map */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Globe className="w-5 h-5" />
                    <span>Location Map</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg overflow-hidden border">
                    <Map
                      issues={[issue]}
                      center={[issue.location.coordinates[1], issue.location.coordinates[0]]}
                      zoom={16}
                      height="300px"
                    />
                  </div>
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      <strong>Coordinates:</strong> {issue.location.coordinates[1].toFixed(6)}, {issue.location.coordinates[0].toFixed(6)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upvote Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Heart className="w-5 h-5" />
                    <span>Community Support</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={handleUpvote}
                    disabled={updating}
                    variant={hasUpvoted ? "default" : "outline"}
                    className={`w-full ${hasUpvoted ? 'bg-gradient-to-r from-primary to-blue-600' : ''}`}
                  >
                    {updating ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <ThumbsUp className={`w-4 h-4 mr-2 ${hasUpvoted ? 'fill-current' : ''}`} />
                    )}
                    {hasUpvoted ? 'Upvoted' : 'Upvote Issue'}
                  </Button>

                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-2xl font-bold text-primary">{issue.upvoteCount}</p>
                    <p className="text-sm text-muted-foreground">
                      {issue.upvoteCount === 1 ? 'person supports' : 'people support'} this issue
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Admin Controls */}
            {isAdmin && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Settings className="w-5 h-5" />
                      <span>Admin Controls</span>
                    </CardTitle>
                    <CardDescription>
                      Manage issue status and resolution
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      onClick={() => handleStatusUpdate('in-progress')}
                      disabled={updating || issue.status === 'in-progress'}
                      variant="outline"
                      className="w-full"
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Mark In Progress
                    </Button>
                    
                    <Button
                      onClick={() => handleStatusUpdate('resolved')}
                      disabled={updating || issue.status === 'resolved'}
                      variant="outline"
                      className="w-full bg-green-50 hover:bg-green-100 text-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Resolved
                    </Button>
                    
                    <Button
                      onClick={() => handleStatusUpdate('open')}
                      disabled={updating || issue.status === 'open'}
                      variant="outline"
                      className="w-full bg-red-50 hover:bg-red-100 text-red-700"
                    >
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Reopen Issue
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Issue Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Issue Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Issue ID:</span>
                      <Badge variant="outline" className="font-mono">{issue._id.slice(-8)}</Badge>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Category:</span>
                      <Badge variant="secondary" className="capitalize">{issue.category}</Badge>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="font-medium">{new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Last Updated:</span>
                      <span className="font-medium">{new Date(issue.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default IssueDetail;