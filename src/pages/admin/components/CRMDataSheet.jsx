import React, { useState, useEffect } from 'react';
import { crmService, userRegistrationService } from '../../../services/crmService';
import { exportUtils } from '../../../services/dataSheetService';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Modal from '../../../components/ui/Modal';
import Badge from '../../../components/ui/Badge';

const CRMDataSheet = () => {
  const [activeTab, setActiveTab] = useState('leads');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState('csv');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    location: ''
  });

  // Form state for adding/editing leads
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    whatsapp: '',
    preferredLocation: '',
    budgetRange: '',
    propertyType: '',
    source: 'manual_entry',
    notes: ''
  });

  // Load data based on active tab
  const loadData = async () => {
    setLoading(true);
    try {
      let result;
      switch (activeTab) {
        case 'leads':
          result = await crmService.getAllLeads(filters);
          break;
        case 'registrations':
          result = await userRegistrationService.getAllRegistrations();
          break;
        case 'combined':
          const [leads, registrations] = await Promise.all([
            crmService.getAllLeads(filters),
            userRegistrationService.getAllRegistrations()
          ]);
          result = [
            ...leads.map(lead => ({ ...lead, type: 'Lead' })),
            ...registrations.map(reg => ({ ...reg, type: 'Registration' }))
          ];
          break;
        case 'analytics':
          result = await crmService.getAnalytics();
          setAnalytics(result);
          break;
        default:
          result = [];
      }
      setData(result);
    } catch (error) {
      console.error('Error loading CRM data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, filters]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLead) {
        await crmService.updateLead(editingLead.id, formData);
      } else {
        await crmService.addLead(formData);
      }
      setShowAddModal(false);
      setEditingLead(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        whatsapp: '',
        preferredLocation: '',
        budgetRange: '',
        propertyType: '',
        source: 'manual_entry',
        notes: ''
      });
      loadData();
    } catch (error) {
      console.error('Error saving lead:', error);
    }
  };

  // Handle edit
  const handleEdit = (lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      whatsapp: lead.whatsapp || '',
      preferredLocation: lead.preferredLocation || '',
      budgetRange: lead.budgetRange || '',
      propertyType: lead.propertyType || '',
      source: lead.source || 'manual_entry',
      notes: lead.notes || ''
    });
    setShowAddModal(true);
  };

  // Handle status update
  const handleStatusUpdate = async (leadId, newStatus) => {
    try {
      await crmService.updateLeadStatus(leadId, newStatus);
      loadData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Handle delete
  const handleDelete = async (leadId) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await crmService.deleteLead(leadId);
        loadData();
      } catch (error) {
        console.error('Error deleting lead:', error);
      }
    }
  };

  // Handle export
  const handleExport = (type, format = 'csv') => {
    setExportType(format);
    setShowExportModal(true);
  };

  // Execute export
  const executeExport = () => {
    try {
      if (exportType === 'csv') {
        const { csvContent, filename } = exportUtils.convertToCSV(data, `${activeTab}_export.csv`);
        exportUtils.downloadCSV(csvContent, filename);
      } else if (exportType === 'json') {
        const { jsonContent, filename } = exportUtils.convertToJSON(data, `${activeTab}_export.json`);
        exportUtils.downloadJSON(jsonContent, filename);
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

    const getStatusColor = (status) => {
      switch (status) {
        case 'new': return 'bg-blue-100 text-blue-800';
        case 'contacted': return 'bg-yellow-100 text-yellow-800';
        case 'interested': return 'bg-green-100 text-green-800';
        case 'converted': return 'bg-purple-100 text-purple-800';
        case 'closed': return 'bg-gray-100 text-gray-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Budget
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item, index) => (
              <tr key={item.id || index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{item.name || '-'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.phone && <div>📞 {item.phone}</div>}
                    {item.email && <div>✉️ {item.email}</div>}
                    {item.whatsapp && <div>💬 {item.whatsapp}</div>}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.preferredLocation || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.budgetRange || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge className={getStatusColor(item.status || 'new')}>
                    {item.status || 'new'}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.type || 'Lead'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                    {item.status && (
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusUpdate(item.id, e.target.value)}
                        className="text-sm border rounded px-2 py-1"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="interested">Interested</option>
                        <option value="converted">Converted</option>
                        <option value="closed">Closed</option>
                      </select>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render analytics
  const renderAnalytics = () => {
    if (!analytics) return <LoadingSpinner />;

    return (
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-500">Total Leads</h3>
            <p className="text-2xl font-bold text-gray-900">{analytics.total}</p>
          </Card>
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-500">New Leads</h3>
            <p className="text-2xl font-bold text-blue-600">{analytics.byStatus.new || 0}</p>
          </Card>
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-500">Converted</h3>
            <p className="text-2xl font-bold text-green-600">{analytics.byStatus.converted || 0}</p>
          </Card>
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-500">Contacted</h3>
            <p className="text-2xl font-bold text-yellow-600">{analytics.byStatus.contacted || 0}</p>
          </Card>
        </div>

        {/* Status Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Leads by Status</h3>
            <div className="space-y-2">
              {Object.entries(analytics.byStatus).map(([status, count]) => (
                <div key={status} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 capitalize">{status}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(count / analytics.total) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-8">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Leads by Location</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {Object.entries(analytics.byLocation).map(([location, count]) => (
                <div key={location} className="flex justify-between">
                  <span className="text-sm text-gray-600">{location}</span>
                  <span className="text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Recent Leads */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Leads</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.recent.map((lead, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {lead.name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.phone || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lead.preferredLocation || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={lead.status === 'new' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                        {lead.status || 'new'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {lead.createdAt ? new Date(lead.createdAt.seconds * 1000).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  const tabs = [
    { id: 'leads', label: 'Leads', icon: '👥' },
    { id: 'registrations', label: 'Registrations', icon: '📝' },
    { id: 'combined', label: 'All Users', icon: '👤' },
    { id: 'analytics', label: 'Analytics', icon: '📊' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CRM Data Sheet</h1>
          <p className="text-gray-600">Manage leads, users, and customer relationships</p>
        </div>
        <div className="flex space-x-2">
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            Add Lead
          </Button>
          {activeTab !== 'analytics' && (
            <>
              <Button
                onClick={() => handleExport(activeTab, 'csv')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Export CSV
              </Button>
              <Button
                onClick={() => handleExport(activeTab, 'json')}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Export JSON
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      {activeTab === 'leads' && (
        <Card className="p-4">
          <div className="flex space-x-4">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="border rounded px-3 py-2"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="interested">Interested</option>
              <option value="converted">Converted</option>
              <option value="closed">Closed</option>
            </select>
            <input
              type="text"
              placeholder="Filter by location..."
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="border rounded px-3 py-2 flex-1"
            />
          </div>
        </Card>
      )}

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
      <Card className="p-6">
        {renderDataTable()}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingLead(null);
          setFormData({
            name: '',
            phone: '',
            email: '',
            whatsapp: '',
            preferredLocation: '',
            budgetRange: '',
            propertyType: '',
            source: 'manual_entry',
            notes: ''
          });
        }}
        title={editingLead ? 'Edit Lead' : 'Add New Lead'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Location</label>
              <input
                type="text"
                value={formData.preferredLocation}
                onChange={(e) => setFormData({ ...formData, preferredLocation: e.target.value })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget Range</label>
              <select
                value={formData.budgetRange}
                onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Select Budget</option>
                <option value="0-5000">₹0 - ₹5,000</option>
                <option value="5000-10000">₹5,000 - ₹10,000</option>
                <option value="10000-15000">₹10,000 - ₹15,000</option>
                <option value="15000-20000">₹15,000 - ₹20,000</option>
                <option value="20000+">₹20,000+</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
              <select
                value={formData.propertyType}
                onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Select Type</option>
                <option value="rent">Rent</option>
                <option value="pg">PG</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                <option value="manual_entry">Manual Entry</option>
                <option value="website_registration">Website Registration</option>
                <option value="phone_call">Phone Call</option>
                <option value="referral">Referral</option>
                <option value="walk_in">Walk-in</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="bg-gray-500 hover:bg-gray-600"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
            >
              {editingLead ? 'Update Lead' : 'Add Lead'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title={`Export ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Data`}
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

export default CRMDataSheet;
