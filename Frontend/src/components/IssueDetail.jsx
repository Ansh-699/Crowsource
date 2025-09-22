import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import Map from './Map';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  TrendingUp, 
  Edit3, 
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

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
        return 'bg-red-100 text-red-800 border-red-200';
      case 'in-progress':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading issue details...</p>
        </div>
      </div>
    );
  }

  if (error && !issue) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Issue</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!issue) return null;

  const isOwner = issue.reporter._id === user._id;
  const isAdmin = user.role === 'admin';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Issue Details</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Issue Header */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{issue.title}</h2>
                <div className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center space-x-2 ${getStatusColor(issue.status)}`}>
                  {getStatusIcon(issue.status)}
                  <span className="capitalize">{issue.status}</span>
                </div>
              </div>

              <div className="flex items-center space-x-6 text-sm text-gray-600 mb-4">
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

              <p className="text-gray-700 leading-relaxed">{issue.description}</p>

              {issue.location.address && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <strong>Address:</strong> {issue.location.address}
                  </p>
                </div>
              )}
            </div>

            {/* Photos */}
            {issue.photos && issue.photos.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Photos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {issue.photos.map((photo, index) => (
                    <img
                      key={index}
                      src={photo.path} // Cloudinary URL
                      alt={`Issue photo ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg border border-gray-300"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
              <Map
                issues={[issue]}
                center={[issue.location.coordinates[1], issue.location.coordinates[0]]}
                zoom={16}
                height="300px"
              />
              <div className="mt-3 text-sm text-gray-600">
                <p>
                  <strong>Coordinates:</strong> {issue.location.coordinates[1].toFixed(6)}, {issue.location.coordinates[0].toFixed(6)}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upvote Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Community Support</h3>
              
              <button
                onClick={handleUpvote}
                disabled={updating}
                className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                  hasUpvoted
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100'
                }`}
              >
                <TrendingUp className="w-5 h-5" />
                <span>{hasUpvoted ? 'Upvoted' : 'Upvote'}</span>
              </button>

              <p className="text-center text-gray-600 mt-3">
                <strong>{issue.upvoteCount}</strong> {issue.upvoteCount === 1 ? 'person' : 'people'} support this issue
              </p>
            </div>

            {/* Admin Controls */}
            {isAdmin && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Controls</h3>
                
                <div className="space-y-3">
                  <button
                    onClick={() => handleStatusUpdate('in-progress')}
                    disabled={updating || issue.status === 'in-progress'}
                    className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Mark In Progress
                  </button>
                  
                  <button
                    onClick={() => handleStatusUpdate('resolved')}
                    disabled={updating || issue.status === 'resolved'}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Mark Resolved
                  </button>
                  
                  <button
                    onClick={() => handleStatusUpdate('open')}
                    disabled={updating || issue.status === 'open'}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Reopen Issue
                  </button>
                </div>
              </div>
            )}

            {/* Issue Info */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Issue Information</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Issue ID:</span>
                  <span className="font-mono text-gray-900">{issue._id.slice(-8)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Category:</span>
                  <span className="capitalize text-gray-900">{issue.category}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="text-gray-900">{new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <span className="text-gray-900">{new Date(issue.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;