import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { signInAdmin, signInAdminWithGoogleRedirect, handleGoogleRedirectResult } from '../../services/authService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import { HomeIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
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
          navigate(from, { replace: true });
        }
      } catch (error) {
        console.error('Google redirect error:', error);
        if (error.message.includes('Unauthorized') || error.message.includes('Admin access required')) {
          setError('Admin access required. Please contact administrator to set admin role for your Google account.');
        } else {
          setError('Google sign-in failed. Please try again.');
        }
      }
    };

    handleRedirect();
  }, [navigate, from]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signInAdmin(formData.email, formData.password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Admin login error:', err);
      if (err.message.includes('Unauthorized')) {
        setError('Access denied. Admin privileges required.');
      } else if (err.message.includes('user-not-found')) {
        setError('No account found with this email address.');
      } else if (err.message.includes('wrong-password')) {
        setError('Incorrect password. Please try again.');
      } else if (err.message.includes('invalid-email')) {
        setError('Please enter a valid email address.');
      } else if (err.message.includes('too-many-requests')) {
        setError('Too many failed attempts. Please try again later.');
      } else {
        setError('Login failed. Please check your credentials and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    try {
      await signInAdminWithGoogleRedirect();
      // Note: User will be redirected to Google, then back to this page
      // The redirect result will be handled in the useEffect above
    } catch (err) {
      console.error('Google sign in error:', err);
      setError('Google sign-in failed. Please try again.');
      setLoading(false);
    }
  };

  const isFormValid = formData.email && formData.password;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link to="/" className="flex items-center justify-center space-x-2 mb-6">
          <div className="bg-primary-600 text-white p-3 rounded-lg">
            <HomeIcon className="h-8 w-8" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Siliguri Rentals</h1>
            <p className="text-sm text-gray-500">Admin Portal</p>
          </div>
        </Link>

        <Card className="sm:max-w-md sm:mx-auto">
          <Card.Header>
            <Card.Title className="text-center">Admin Login</Card.Title>
            <p className="text-center text-gray-600 text-sm mt-2">
              Sign in to access the admin dashboard
            </p>
          </Card.Header>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@example.com"
              required
              disabled={loading}
              leftIcon="@"
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              disabled={loading}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              }
            />

            <Button
              type="submit"
              fullWidth
              loading={loading}
              disabled={!isFormValid || loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with</span>
            </div>
          </div>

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
            {loading ? 'Redirecting to Google...' : 'Continue with Google'}
          </Button>

          <Card.Footer>
            <div className="text-center space-y-2">
              <Link 
                to="/admin/forgot-password"
                className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
              >
                Forgot your password?
              </Link>
              
              <div className="text-xs text-gray-500">
                <Link 
                  to="/"
                  className="hover:text-gray-700 transition-colors"
                >
                  ← Back to Website
                </Link>
              </div>
            </div>
          </Card.Footer>
        </Card>

        {/* Development Helper */}
        {import.meta.env.DEV && (
          <div className="mt-8 sm:max-w-md sm:mx-auto space-y-4">
            <Card className="bg-yellow-50 border-yellow-200">
              <div className="text-center">
                <h4 className="font-medium text-yellow-800 mb-2">Development Mode</h4>
                <p className="text-sm text-yellow-700 mb-3">
                  For testing, you can create an admin user or use these demo credentials:
                </p>
                <div className="space-y-1 text-xs text-yellow-600">
                  <p>Email: admin@siligurirents.com</p>
                  <p>Password: admin123</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 border-yellow-300 text-yellow-700 hover:bg-yellow-100"
                  onClick={() => {
                    setFormData({
                      email: 'admin@siligurirents.com',
                      password: 'admin123'
                    });
                  }}
                >
                  Fill Demo Credentials
                </Button>
              </div>
            </Card>
            
            <Card className="bg-blue-50 border-blue-200">
              <div className="text-center">
                <h4 className="font-medium text-blue-800 mb-2">Google OAuth Setup</h4>
                <div className="text-xs text-blue-700 space-y-2">
                  <p>To enable Google admin login:</p>
                  <ol className="text-left list-decimal list-inside space-y-1">
                    <li>Enable Google Auth in Firebase Console</li>
                    <li>Add your domain to authorized domains</li>
                    <li>Click "Continue with Google" (redirects to Google)</li>
                    <li>In Firebase Console, change user role to 'admin'</li>
                    <li>Sign in again to access admin dashboard</li>
                  </ol>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;