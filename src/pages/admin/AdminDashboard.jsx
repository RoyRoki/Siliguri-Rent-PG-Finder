import React, { useState, useEffect } from 'react';
import { 
  BuildingOffice2Icon, 
  BuildingStorefrontIcon, 
  UsersIcon,
  ChartBarIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import Card from '../../components/ui/Card';
import { dashboardService } from '../../services/dashboardService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRentProperties: 0,
    totalPGProperties: 0,
    totalLeads: 0,
    activeInquiries: 0,
    totalProperties: 0,
    activeLeads: 0,
    activeUsers: 0,
    totalUsers: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [quickOverview, setQuickOverview] = useState({
    propertiesListed: 0,
    activeLeads: 0,
    thisMonthGrowth: 0,
    responseRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [statsData, activitiesData, overviewData] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRecentActivities(),
          dashboardService.getQuickOverview()
        ]);

        setStats(statsData);
        setRecentActivities(activitiesData);
        setQuickOverview(overviewData);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Stats configuration - full functionality
  const statsConfig = [
    {
      title: 'Total Rent Properties',
      value: (stats.totalRentProperties || 0).toString(),
      icon: BuildingOffice2Icon,
      color: 'text-blue-600',
      bg: 'bg-blue-100'
    },
    {
      title: 'Total PG Properties', 
      value: (stats.totalPGProperties || 0).toString(),
      icon: BuildingStorefrontIcon,
      color: 'text-green-600',
      bg: 'bg-green-100'
    },
    {
      title: 'Total Leads',
      value: (stats.totalLeads || 0).toString(),
      icon: UsersIcon,
      color: 'text-purple-600',
      bg: 'bg-purple-100'
    },
    {
      title: 'Active Inquiries',
      value: (stats.activeInquiries || 0).toString(),
      icon: ChartBarIcon,
      color: 'text-orange-600',
      bg: 'bg-orange-100'
    }
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Overview of your property management system</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Overview of your property management system</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Error Loading Dashboard</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Overview of your property management system</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn btn-outline btn-sm">
            <EyeIcon className="h-4 w-4 mr-2" />
            View Website
          </button>
        </div>
      </div>


      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsConfig.map((stat) => (
          <Card key={stat.title} className="p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bg} dark:bg-opacity-20`}>
                <stat.icon className={`h-6 w-6 ${stat.color} dark:opacity-80`} />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <Card.Header>
            <Card.Title>Recent Activity</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {activity.type}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.time}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {activity.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card.Content>
        </Card>

        {/* Quick Stats */}
        <Card>
          <Card.Header>
            <Card.Title>Quick Overview</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Properties Listed</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{quickOverview.propertiesListed || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Leads</span>
                <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">{quickOverview.activeLeads || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">This Month</span>
                <span className="text-sm font-semibold text-green-600 dark:text-green-400">+{quickOverview.thisMonthGrowth || 0}%</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Response Rate</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{quickOverview.responseRate || 0}%</span>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;