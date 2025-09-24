import React from 'react';
import { 
  BuildingOffice2Icon, 
  BuildingStorefrontIcon, 
  UsersIcon,
  ChartBarIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import Card from '../../components/ui/Card';

const AdminDashboard = () => {
  const stats = [
    {
      title: 'Total Rent Properties',
      value: '24',
      icon: BuildingOffice2Icon,
      color: 'text-blue-600',
      bg: 'bg-blue-100'
    },
    {
      title: 'Total PG Properties', 
      value: '18',
      icon: BuildingStorefrontIcon,
      color: 'text-green-600',
      bg: 'bg-green-100'
    },
    {
      title: 'Total Leads',
      value: '156',
      icon: UsersIcon,
      color: 'text-purple-600',
      bg: 'bg-purple-100'
    },
    {
      title: 'Active Inquiries',
      value: '32',
      icon: ChartBarIcon,
      color: 'text-orange-600',
      bg: 'bg-orange-100'
    }
  ];

  const recentActivities = [
    { type: 'New Property', message: 'Rent property added in Sevoke Road', time: '2 hours ago' },
    { type: 'New Lead', message: 'Lead inquiry for PG accommodation', time: '4 hours ago' },
    { type: 'Property Updated', message: 'PG property details updated', time: '1 day ago' },
    { type: 'New Registration', message: 'User registered for updates', time: '1 day ago' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your property management system</p>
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
        {stats.map((stat) => (
          <Card key={stat.title} className="p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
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
                      <span className="text-sm font-medium text-gray-900">
                        {activity.type}
                      </span>
                      <span className="text-xs text-gray-500">
                        {activity.time}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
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
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Properties Listed</span>
                <span className="text-sm font-semibold text-gray-900">42</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Active Leads</span>
                <span className="text-sm font-semibold text-gray-900">28</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">This Month</span>
                <span className="text-sm font-semibold text-green-600">+12%</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Response Rate</span>
                <span className="text-sm font-semibold text-gray-900">89%</span>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;