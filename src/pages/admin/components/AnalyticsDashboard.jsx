import React from 'react';
import { 
  UserGroupIcon, 
  PlusIcon, 
  ChartBarIcon,
  TrendingUpIcon,
  TrendingDownIcon
} from '@heroicons/react/24/outline';

const AnalyticsDashboard = ({ analytics, registrations = [] }) => {
  const AnalyticsCard = ({ title, value, icon: Icon, color = 'blue', trend = null }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className={`p-3 rounded-full bg-${color}-100`}>
            <Icon className={`h-6 w-6 text-${color}-600`} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-semibold text-gray-900">{value}</p>
          </div>
        </div>
        {trend && (
          <div className={`flex items-center text-sm ${
            trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
          }`}>
            {trend > 0 ? (
              <TrendingUpIcon className="h-4 w-4 mr-1" />
            ) : trend < 0 ? (
              <TrendingDownIcon className="h-4 w-4 mr-1" />
            ) : null}
            {trend !== 0 && `${Math.abs(trend)}%`}
          </div>
        )}
      </div>
    </div>
  );

  const ProgressBar = ({ label, value, total, color = 'blue' }) => {
    const percentage = total > 0 ? (value / total) * 100 : 0;
    
    return (
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <div className="flex items-center space-x-2">
          <div className="w-32 bg-gray-200 rounded-full h-2">
            <div 
              className={`bg-${color}-600 h-2 rounded-full transition-all duration-300`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          <span className="text-sm text-gray-600 w-8">{value}</span>
        </div>
      </div>
    );
  };

  const conversionRate = analytics.total > 0 ? 
    ((analytics.byStatus?.converted || 0) / analytics.total * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnalyticsCard
          title="Total Leads"
          value={analytics.total || 0}
          icon={UserGroupIcon}
          color="blue"
        />
        <AnalyticsCard
          title="New Leads"
          value={analytics.byStatus?.new || 0}
          icon={PlusIcon}
          color="green"
        />
        <AnalyticsCard
          title="Converted"
          value={analytics.byStatus?.converted || 0}
          icon={ChartBarIcon}
          color="purple"
        />
        <AnalyticsCard
          title="Conversion Rate"
          value={`${conversionRate}%`}
          icon={TrendingUpIcon}
          color="orange"
        />
      </div>

      {/* User Registrations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnalyticsCard
          title="User Registrations"
          value={registrations.length}
          icon={UserGroupIcon}
          color="indigo"
        />
        <AnalyticsCard
          title="Active Users"
          value={registrations.filter(reg => reg.isActive).length}
          icon={UserGroupIcon}
          color="green"
        />
        <AnalyticsCard
          title="Inactive Users"
          value={registrations.filter(reg => !reg.isActive).length}
          icon={UserGroupIcon}
          color="red"
        />
        <AnalyticsCard
          title="Email Subscribers"
          value={registrations.filter(reg => reg.notifications?.email).length}
          icon={UserGroupIcon}
          color="blue"
        />
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Status Distribution */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Leads by Status</h3>
          <div className="space-y-3">
            {Object.entries(analytics.byStatus || {}).map(([status, count]) => (
              <ProgressBar
                key={status}
                label={status.charAt(0).toUpperCase() + status.slice(1)}
                value={count}
                total={analytics.total}
                color="blue"
              />
            ))}
          </div>
        </div>

        {/* Location Distribution */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Leads by Location</h3>
          <div className="space-y-3">
            {Object.entries(analytics.byLocation || {}).map(([location, count]) => (
              <ProgressBar
                key={location}
                label={location}
                value={count}
                total={analytics.total}
                color="green"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {analytics.recent && analytics.recent.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Leads</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.recent.slice(0, 10).map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {lead.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        lead.status === 'new' ? 'bg-blue-100 text-blue-800' :
                        lead.status === 'contacted' ? 'bg-yellow-100 text-yellow-800' :
                        lead.status === 'interested' ? 'bg-purple-100 text-purple-800' :
                        lead.status === 'converted' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.preferredLocation || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lead.createdAt ? new Date(lead.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
