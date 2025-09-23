import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import Map from './Map';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { 
  Filter, 
  MapPin, 
  Calendar, 
  Users, 
  TrendingUp, 
  CheckCircle,
  Clock,
  AlertCircle,
  BarChart3,
  Download,
  Eye,
  Search,
  Settings,
  Shield,
  Loader2,
  Activity,
  Grid3X3,
  Map as MapIcon,
  List,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    startDate: '',
    endDate: ''
  });
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0
  });

  const categories = ['pothole', 'streetlight', 'garbage', 'water', 'traffic', 'other'];
  const statuses = ['open', 'in-progress', 'resolved'];

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Fetch all issues
  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      // Avoid sending empty string params
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v && String(v).trim() !== '')
      );
      const response = await api.get('/issues', { params });
      const issuesData = response.data.data;
      setIssues(issuesData);
      
      // Calculate stats
      setStats({
        total: issuesData.length,
        open: issuesData.filter(i => i.status === 'open').length,
        inProgress: issuesData.filter(i => i.status === 'in-progress').length,
        resolved: issuesData.filter(i => i.status === 'resolved').length
      });
      
      setError('');
    } catch (err) {
      console.error('Error fetching issues:', err);
      setError('Failed to load issues');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleIssueClick = (issue) => {
    navigate(`/issue/${issue._id}`);
  };

  const handleStatusUpdate = async (issueId, newStatus) => {
    try {
      await api.patch(`/issues/${issueId}`, { status: newStatus });
      fetchIssues(); // Refresh the list
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update issue status');
    }
  };

  const exportData = () => {
    const csvContent = [
      ['ID', 'Title', 'Category', 'Status', 'Reporter', 'Created', 'Upvotes'].join(','),
      ...issues.map(issue => [
        issue._id,
        `"${issue.title}"`,
        issue.category,
        issue.status,
        issue.reporter.name,
        new Date(issue.createdAt).toLocaleDateString(),
        issue.upvoteCount
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `civic-issues-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const StatusBadge = ({ status }) => {
    const variants = {
      open: 'destructive',
      'in-progress': 'default',
      resolved: 'secondary'
    };

    const icons = {
      open: <AlertCircle className="w-3 h-3" />,
      'in-progress': <Clock className="w-3 h-3" />,
      resolved: <CheckCircle className="w-3 h-3" />
    };

    return (
      <Badge variant={variants[status]} className="flex items-center space-x-1">
        {icons[status]}
        <span className="capitalize">{status}</span>
      </Badge>
    );
  };

  const IssueTable = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <List className="w-5 h-5" />
          <span>All Issues</span>
        </CardTitle>
        <CardDescription>
          Comprehensive list of all reported civic issues
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Issue
                </th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Category
                </th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Status
                </th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Reporter
                </th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Created
                </th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Upvotes
                </th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue, index) => (
                <motion.tr 
                  key={issue._id} 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b hover:bg-muted/50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <div className="font-medium">{issue.title}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {issue.description}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant="outline" className="capitalize">
                      {issue.category}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status={issue.status} />
                  </td>
                  <td className="py-4 px-4 text-sm">
                    {issue.reporter.name}
                  </td>
                  <td className="py-4 px-4 text-sm">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">{issue.upvoteCount}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleIssueClick(issue)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {issue.status !== 'resolved' && (
                        <Select
                          value={issue.status}
                          onValueChange={(value) => handleStatusUpdate(issue._id, value)}
                        >
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </motion.div>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-background"
    >
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">FixMyCity Admin</h1>
                  <p className="text-muted-foreground">Monitor and manage civic issues across the platform</p>
                </div>
              </div>
            </div>
            
            <Button
              onClick={exportData}
              className="bg-gradient-to-r from-green-600 to-green-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="relative overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-6 h-6 text-primary" />
                  <div>
                    <p className="text-3xl font-bold">{stats.total}</p>
                    <p className="text-sm text-muted-foreground">All time</p>
                  </div>
                </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-full" />
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="relative overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Open Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-6 h-6 text-destructive" />
                  <div>
                    <p className="text-3xl font-bold">{stats.open}</p>
                    <p className="text-sm text-muted-foreground">Needs attention</p>
                  </div>
                </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-destructive/10 to-transparent rounded-bl-full" />
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="relative overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Clock className="w-6 h-6 text-yellow-600" />
                  <div>
                    <p className="text-3xl font-bold">{stats.inProgress}</p>
                    <p className="text-sm text-muted-foreground">Being worked on</p>
                  </div>
                </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-yellow-100 to-transparent rounded-bl-full" />
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="relative overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="text-3xl font-bold">{stats.resolved}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-green-100 to-transparent rounded-bl-full" />
            </Card>
          </motion.div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-6 bg-muted p-1 rounded-lg">
          <Button
            variant={activeTab === 'overview' ? "default" : "ghost"}
            onClick={() => setActiveTab('overview')}
            className="flex-1"
          >
            <Grid3X3 className="w-4 h-4 mr-2" />
            Overview
          </Button>
          <Button
            variant={activeTab === 'map' ? "default" : "ghost"}
            onClick={() => setActiveTab('map')}
            className="flex-1"
          >
            <MapIcon className="w-4 h-4 mr-2" />
            Map View
          </Button>
          <Button
            variant={activeTab === 'table' ? "default" : "ghost"}
            onClick={() => setActiveTab('table')}
            className="flex-1"
          >
            <List className="w-4 h-4 mr-2" />
            Issue List
          </Button>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Filters</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={filters.status || 'all'}
                    onValueChange={(value) => setFilters({ ...filters, status: value === 'all' ? '' : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {statuses.map(status => (
                        <SelectItem key={status} value={status} className="capitalize">
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Select
                    value={filters.category || 'all'}
                    onValueChange={(value) => setFilters({ ...filters, category: value === 'all' ? '' : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category} className="capitalize">
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date</label>
                  <Input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">End Date</label>
                  <Input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Content based on active tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5" />
                  <span>Recent Issues</span>
                </CardTitle>
                <CardDescription>
                  Latest reported civic issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {issues.slice(0, 5).map((issue, index) => (
                    <motion.div 
                      key={issue._id} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => handleIssueClick(issue)}
                    >
                      <div className="flex-1 space-y-1">
                        <h4 className="font-medium">{issue.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {issue.category} • {issue.reporter.name}
                        </p>
                      </div>
                      <StatusBadge status={issue.status} />
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5" />
                  <span>Category Distribution</span>
                </CardTitle>
                <CardDescription>
                  Issues breakdown by category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.map((category, index) => {
                    const count = issues.filter(i => i.category === category).length;
                    const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
                    return (
                      <motion.div 
                        key={category}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-center justify-between"
                      >
                        <span className="capitalize text-sm font-medium">{category}</span>
                        <div className="flex items-center space-x-3">
                          <div className="w-20 bg-muted rounded-full h-2">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ delay: 0.5 + (0.1 * index), duration: 0.8 }}
                              className="bg-gradient-to-r from-primary to-blue-600 h-2 rounded-full" 
                            />
                          </div>
                          <Badge variant="secondary" className="min-w-[2rem] justify-center">
                            {count}
                          </Badge>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === 'map' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapIcon className="w-5 h-5" />
                  <span>Issues Map</span>
                </CardTitle>
                <CardDescription>
                  Geographic distribution of all civic issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border">
                  <Map
                    issues={issues}
                    onIssueClick={handleIssueClick}
                    height="600px"
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === 'table' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <IssueTable />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default AdminDashboard;