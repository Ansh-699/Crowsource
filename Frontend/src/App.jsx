import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';
import HomeNew from './components/HomeNew';
import Login from './components/Login';
import Signup from './components/Signup';
import NewDashboard from './components/NewDashboard';
import ReportIssue from './components/ReportIssue';
import IssueDetail from './components/IssueDetail';
import AdminDashboard from './components/AdminDashboard';
import { AnimatePresence, motion } from 'framer-motion';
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

// Page transition wrapper
const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{
        duration: 0.3,
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
};

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="fixmycity-theme">
      <AuthProvider>
        <Router>
          <div className="App min-h-screen bg-background text-foreground antialiased">
            <ConditionalNavigation />
            <AnimatePresence mode="wait">
              <Routes>
                <Route 
                  path="/" 
                  element={
                    <PageTransition>
                      <HomeNew />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/login" 
                  element={
                    <PageTransition>
                      <Login />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/signup" 
                  element={
                    <PageTransition>
                      <Signup />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <PageTransition>
                        <NewDashboard />
                      </PageTransition>
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <PageTransition>
                        <AdminDashboard />
                      </PageTransition>
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/report/new" 
                  element={
                    <ProtectedRoute>
                      <PageTransition>
                        <ReportIssue />
                      </PageTransition>
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/issue/:id" 
                  element={
                    <ProtectedRoute>
                      <PageTransition>
                        <IssueDetail />
                      </PageTransition>
                    </ProtectedRoute>
                  } 
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
