import React, { useState, useEffect } from 'react';
import { dataSheetService, exportUtils } from '../../services/dataSheetService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import CRMDataSheet from './components/CRMDataSheet';

const DataSheet = () => {
  const [activeTab, setActiveTab] = useState('properties');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState('csv');
  const [exportData, setExportData] = useState([]);
  const [exportTitle, setExportTitle] = useState('');

  // Load data based on active tab
  const loadData = async () => {
    setLoading(true);
    try {
      let result;
      switch (activeTab) {
        case 'rent':
          result = await dataSheetService.getRentData();
          break;
        case 'pg':
          result = await dataSheetService.getPGData();
          break;
        case 'properties':
          result = await dataSheetService.getCombinedPropertyData();
          break;
        case 'users':
          result = await dataSheetService.getPaidUsersData();
          break;
        case 'room-options':
          result = await dataSheetService.getPGRoomOptionsData();
          break;
        case 'meal-plans':
          result = await dataSheetService.getMealPlanData();
          break;
        case 'analytics':
          result = await dataSheetService.getAnalyticsData();
          setAnalytics(result);
          break;
        default:
          result = [];
      }
      setData(result);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // Handle export
  const handleExport = (type, format = 'csv') => {
    setExportType(format);
    setExportData(data);
    setExportTitle(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Data`);
    setShowExportModal(true);
  };

  // Execute export
  const executeExport = () => {
    try {
      if (exportType === 'csv') {
        const { csvContent, filename } = exportUtils.convertToCSV(exportData, `${exportTitle.toLowerCase().replace(/\s+/g, '_')}.csv`);
        exportUtils.downloadCSV(csvContent, filename);
      } else if (exportType === 'json') {
        const { jsonContent, filename } = exportUtils.convertToJSON(exportData, `${exportTitle.toLowerCase().replace(/\s+/g, '_')}.json`);
        exportUtils.downloadJSON(jsonContent, filename);
      } else if (exportType === 'pdf') {
        const htmlContent = exportUtils.generatePDFContent(exportData, exportTitle);
        exportUtils.downloadPDF(htmlContent, `${exportTitle.toLowerCase().replace(/\s+/g, '_')}.pdf`);
      }
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  // Render data table
  const renderDataTable = () => {
    if (loading) {
      return <LoadingSpinner />;
    }

    if (!data || data.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-500">No data available</p>
        </div>
      );
    }

    if (activeTab === 'analytics') {
      return renderAnalytics();
    }

    const headers = Object.keys(data[0]);
    
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {headers.map((header, index) => (
                <th
                  key={index}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.slice(0, 100).map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                {headers.map((header, colIndex) => (
                  <td
                    key={colIndex}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                  >
                    {row[header] || '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {data.length > 100 && (
          <div className="text-center py-4 text-gray-500">
            Showing first 100 records of {data.length} total records
          </div>
        )}
      </div>
    );
  };

  // Render analytics
  const renderAnalytics = () => {
    if (!analytics) return <LoadingSpinner />;

    return (
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(analytics.summary).map(([key, value]) => (
            <Card key={key} className="p-4">
              <h3 className="text-sm font-medium text-gray-500">{key}</h3>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </Card>
          ))}
        </div>

        {/* Rent Analytics */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Rent Properties Analytics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(analytics.rentAnalytics).map(([key, value]) => (
              <div key={key} className="text-center">
                <p className="text-2xl font-bold text-blue-600">{value}</p>
                <p className="text-sm text-gray-500">{key}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* PG Analytics */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">PG Properties Analytics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(analytics.pgAnalytics).map(([key, value]) => (
              <div key={key} className="text-center">
                <p className="text-2xl font-bold text-green-600">{value}</p>
                <p className="text-sm text-gray-500">{key}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* User Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Users by Status</h3>
            <div className="space-y-2">
              {Object.entries(analytics.userAnalytics.byStatus).map(([status, count]) => (
                <div key={status} className="flex justify-between">
                  <span className="text-sm text-gray-600">{status}</span>
                  <span className="text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Users by Location</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {Object.entries(analytics.userAnalytics.byLocation).map(([location, count]) => (
                <div key={location} className="flex justify-between">
                  <span className="text-sm text-gray-600">{location}</span>
                  <span className="text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'properties', label: 'All Properties', icon: '🏠' },
    { id: 'rent', label: 'Rent Properties', icon: '🏘️' },
    { id: 'pg', label: 'PG Properties', icon: '🏢' },
    { id: 'users', label: 'Users & Leads', icon: '👥' },
    { id: 'room-options', label: 'PG Room Options', icon: '🛏️' },
    { id: 'meal-plans', label: 'Meal Plans', icon: '🍽️' },
    { id: 'crm', label: 'CRM Management', icon: '💼' },
    { id: 'analytics', label: 'Analytics', icon: '📊' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Sheets</h1>
          <p className="text-gray-600">Export and manage property and user data</p>
        </div>
        {activeTab !== 'analytics' && (
          <div className="flex space-x-2">
            <Button
              onClick={() => handleExport(activeTab, 'csv')}
              className="bg-green-600 hover:bg-green-700"
            >
              Export CSV
            </Button>
            <Button
              onClick={() => handleExport(activeTab, 'json')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Export JSON
            </Button>
            <Button
              onClick={() => handleExport(activeTab, 'pdf')}
              className="bg-red-600 hover:bg-red-700"
            >
              Export PDF
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Data Table */}
      {activeTab === 'crm' ? (
        <CRMDataSheet />
      ) : (
        <Card className="p-6">
          {renderDataTable()}
        </Card>
      )}

      {/* Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title={`Export ${exportTitle}`}
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Export {data.length} records as {exportType.toUpperCase()}
          </p>
          <div className="flex justify-end space-x-2">
            <Button
              onClick={() => setShowExportModal(false)}
              className="bg-gray-500 hover:bg-gray-600"
            >
              Cancel
            </Button>
            <Button
              onClick={executeExport}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Download
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DataSheet;