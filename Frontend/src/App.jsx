import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';
import HomeNew from './components/HomeNew';
import Login from './components/Login';
import Signup from './components/Signup';
import NewDashboard from './components/NewDashboard';
import ReportIssue from './components/ReportIssue';
import IssueDetail from './components/IssueDetail';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

// Component to conditionally show navigation
const ConditionalNavigation = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Don't show navigation on home, login, or signup pages if not logged in
  const hideNavPages = ['/', '/login', '/signup'];
  const shouldHideNav = !user && hideNavPages.includes(location.pathname);
  
  return shouldHideNav ? null : <Navigation />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <ConditionalNavigation />
          <Routes>
            <Route path="/" element={<HomeNew />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <NewDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/report/new" 
              element={
                <ProtectedRoute>
                  <ReportIssue />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/issue/:id" 
              element={
                <ProtectedRoute>
                  <IssueDetail />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
