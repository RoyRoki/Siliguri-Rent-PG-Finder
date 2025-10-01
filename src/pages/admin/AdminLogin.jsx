import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { signInAdminWithGoogle, signInAdminWithGoogleRedirect, handleGoogleRedirectResult } from '../../services/authService';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Header from '../../components/common/Header';
import { HomeIcon } from '@heroicons/react/24/outline';

const AdminLogin = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, isAdmin } = useAuth();


  const from = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    if (currentUser && isAdmin()) {
      navigate(from, { replace: true });
    }
  }, [currentUser, isAdmin, navigate, from]);

  // Handle Google OAuth redirect result
  useEffect(() => {
    const handleRedirect = async () => {
      try {
        const result = await handleGoogleRedirectResult();
        
        if (result) {
          setTimeout(() => {
            navigate(from, { replace: true });
          }, 100);
        }
      } catch (error) {
        if (error.message.includes('Unauthorized') || error.message.includes('Admin access required')) {
          setError('Admin access required. Please contact administrator to set admin role for your Google account.');
        } else {
          setError('Google sign-in failed. Please try again.');
        }
      }
    };

    if (window.location.pathname === '/admin/login') {
      handleRedirect();
    }
  }, [navigate, from]);


  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await signInAdminWithGoogle();
      
      if (result) {
        navigate(from, { replace: true });
      }
    } catch (err) {
      // If popup fails, try redirect method
      try {
        await signInAdminWithGoogleRedirect();
      } catch (redirectErr) {
        if (err.message.includes('popup-closed-by-user') || redirectErr.message.includes('popup-closed-by-user')) {
          setError('Sign-in cancelled. Please try again.');
        } else if (err.message.includes('popup-blocked') || redirectErr.message.includes('popup-blocked')) {
          setError('Popup blocked by browser. Please allow popups and try again.');
        } else if (err.message.includes('Admin access required') || redirectErr.message.includes('Admin access required')) {
          setError('Admin access required. Please contact administrator to set admin role for your Google account.');
        } else {
          setError('Google sign-in failed. Please try again.');
        }
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 py-16">
        <div className="container-custom text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Admin Portal</h1>
          <p className="text-xl text-primary-100">Access the admin dashboard to manage properties and users</p>
        </div>
      </div>

      {/* Login Section */}
      <div className="flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Card className="sm:max-w-md sm:mx-auto">
            <Card.Header>
              <Card.Title className="text-center">Admin Login</Card.Title>
              <p className="text-center text-gray-600 dark:text-gray-400 text-sm mt-2">
                Sign in with your Google account to access the admin dashboard
              </p>
            </Card.Header>

            <div className="space-y-6">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Google Sign In */}
              <Button
                onClick={handleGoogleSignIn}
                fullWidth
                variant="outline"
                loading={loading}
                disabled={loading}
                icon={
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                }
              >
                {loading ? 'Opening Google Sign-in...' : 'Continue with Google'}
              </Button>
            </div>

            <Card.Footer>
              <div className="text-center">
                <Link 
                  to="/"
                  className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  ← Back to Website
                </Link>
              </div>
            </Card.Footer>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;