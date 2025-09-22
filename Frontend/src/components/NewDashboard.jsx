import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import Map from './Map';
import { Plus, Filter, MapPin, Calendar, Users, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [myIssues, setMyIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('map');
  const [filters, setFilters] = useState({
    status: '',
    category: ''
  });

  const categories = ['pothole', 'streetlight', 'garbage', 'water', 'traffic', 'other'];
  const statuses = ['open', 'in-progress', 'resolved'];

  // Fetch all issues
  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await api.get('/issues', { params: filters });
      setIssues(response.data.data);
      setError('');
    } catch (err) {
      console.error('Error fetching issues:', err);
      setError('Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's issues
  const fetchMyIssues = async () => {
    try {
      const response = await api.get('/issues/user/my-issues');
      setMyIssues(response.data.data);
    } catch (err) {
      console.error('Error fetching my issues:', err);
    }
  };

  useEffect(() => {
    fetchIssues();
    fetchMyIssues();
  }, [filters]);

  const handleIssueClick = (issue) => {
    navigate(`/issue/${issue._id}`);
  };

  const handleUpvote = async (issueId) => {
    try {
      await api.post(`/issues/${issueId}/upvote`);
      // Refresh issues to get updated upvote counts
      fetchIssues();
      if (activeTab === 'my-issues') {
        fetchMyIssues();
      }
    } catch (err) {
      console.error('Error upvoting issue:', err);
    }
  };

  const IssueCard = ({ issue, showUpvote = true }) => (
    <div 
      className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => handleIssueClick(issue)}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 flex-1">{issue.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          issue.status === 'open' ? 'bg-red-100 text-red-800' :
          issue.status === 'in-progress' ? 'bg-amber-100 text-amber-800' :
          'bg-green-100 text-green-800'
        }`}>
          {issue.status}
        </span>
      </div>
      
      <p className="text-gray-700 dark:text-gray-300 text-sm mb-3 line-clamp-2">{issue.description}</p>
      
      <div className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-300">
        <div className="flex items-center space-x-4">
          <span className="flex items-center font-medium">
            <MapPin className="w-3 h-3 mr-1 text-blue-600" />
            <span className="capitalize">{issue.category}</span>
          </span>
          <span className="flex items-center">
            <Calendar className="w-3 h-3 mr-1 text-gray-600" />
            {new Date(issue.createdAt).toLocaleDateString()}
          </span>
        </div>
        
        {showUpvote && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleUpvote(issue._id);
            }}
            className="flex items-center space-x-1 px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium transition-colors"
          >
            <TrendingUp className="w-3 h-3" />
            <span>{issue.upvoteCount}</span>
          </button>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Civic Issues Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.name}</p>
            </div>
            
            <button
              onClick={() => navigate('/report/new')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Report Issue</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <MapPin className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{issues.length}</p>
                <p className="text-gray-700 font-medium">Total Issues</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{myIssues.length}</p>
                <p className="text-gray-700 font-medium">My Reports</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-amber-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">
                  {issues.filter(i => i.status === 'in-progress').length}
                </p>
                <p className="text-gray-700 font-medium">In Progress</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-red-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">
                  {issues.filter(i => i.status === 'resolved').length}
                </p>
                <p className="text-gray-700 font-medium">Resolved</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 rounded-md flex-1 text-sm font-medium transition-colors ${
              activeTab === 'map'
                ? 'bg-white text-blue-600 shadow-sm font-semibold'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            Map View
          </button>
          <button
            onClick={() => setActiveTab('all-issues')}
            className={`px-4 py-2 rounded-md flex-1 text-sm font-medium transition-colors ${
              activeTab === 'all-issues'
                ? 'bg-white text-blue-600 shadow-sm font-semibold'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            All Issues
          </button>
          <button
            onClick={() => setActiveTab('my-issues')}
            className={`px-4 py-2 rounded-md flex-1 text-sm font-medium transition-colors ${
              activeTab === 'my-issues'
                ? 'bg-white text-blue-600 shadow-sm font-semibold'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            My Reports
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6 shadow-sm">
          <div className="flex items-center space-x-4">
            <Filter className="w-5 h-5 text-gray-500" />
            <div className="flex space-x-4 flex-1">
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-800 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="" className="text-gray-700">All Statuses</option>
                {statuses.map(status => (
                  <option key={status} value={status} className="text-gray-800 capitalize">{status}</option>
                ))}
              </select>
              
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-800 font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="" className="text-gray-700">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category} className="text-gray-800 capitalize">{category}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'map' && (
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <Map
              issues={issues}
              onIssueClick={handleIssueClick}
              height="500px"
            />
          </div>
        )}

        {activeTab === 'all-issues' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {issues.length > 0 ? (
              issues.map(issue => (
                <IssueCard key={issue._id} issue={issue} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-medium text-lg">No issues found</p>
                <p className="text-gray-600 mt-2">Try adjusting your filters or check back later.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'my-issues' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myIssues.length > 0 ? (
              myIssues.map(issue => (
                <IssueCard key={issue._id} issue={issue} showUpvote={false} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-medium text-lg">You haven't reported any issues yet</p>
                <p className="text-gray-600 mt-2">Be the first to make a difference in your community!</p>
                <button
                  onClick={() => navigate('/report/new')}
                  className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Report Your First Issue
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;