import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  ChartBarIcon,
  UserGroupIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  EyeIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { crmService, userRegistrationService, exportService, LEAD_STATUS } from '../../services/crmService';
import { contactService, MESSAGE_STATUS } from '../../services/contactService';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import NotificationContainer from '../../components/ui/NotificationContainer';

const CRMManagement = () => {
  // State management
  const [activeTab, setActiveTab] = useState('leads');
  const [leads, setLeads] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showInteractionModal, setShowInteractionModal] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Form states
  const [newLead, setNewLead] = useState({
    name: '',
    phone: '',
    email: '',
    whatsapp: '',
    preferredLocation: '',
    budgetRange: '',
    propertyType: 'both',
    source: 'website',
    notes: ''
  });

  const [newInteraction, setNewInteraction] = useState({
    type: 'call',
    notes: '',
    followUpDate: ''
  });

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [leadsData, registrationsData, messagesData, analyticsData] = await Promise.all([
        crmService.getAllLeads(),
        userRegistrationService.getAllRegistrations(),
        contactService.getAllMessages(),
        crmService.getAnalytics()
      ]);
      
      setLeads(leadsData);
      setRegistrations(registrationsData);
      setContactMessages(messagesData);
      setAnalytics(analyticsData);
    } catch (error) {
      showNotification('Error loading data: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  // Lead management functions
  const handleAddLead = async (e) => {
    e.preventDefault();
    try {
      await crmService.addLead(newLead);
      showNotification('Lead added successfully');
      setShowAddLeadModal(false);
      setNewLead({
        name: '',
        phone: '',
        email: '',
        whatsapp: '',
        preferredLocation: '',
        budgetRange: '',
        propertyType: 'both',
        source: 'website',
        notes: ''
      });
      loadData();
    } catch (error) {
      showNotification('Error adding lead: ' + error.message, 'error');
    }
  };

  const handleUpdateLeadStatus = async (leadId, newStatus) => {
    try {
      await crmService.updateLeadStatus(leadId, newStatus);
      showNotification('Lead status updated successfully');
      loadData();
    } catch (error) {
      showNotification('Error updating lead status: ' + error.message, 'error');
    }
  };

  const handleAddInteraction = async (e) => {
    e.preventDefault();
    try {
      await crmService.addInteraction(selectedLead.id, newInteraction);
      showNotification('Interaction added successfully');
      setShowInteractionModal(false);
      setNewInteraction({ type: 'call', notes: '', followUpDate: '' });
      loadData();
    } catch (error) {
      showNotification('Error adding interaction: ' + error.message, 'error');
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await crmService.deleteLead(leadId);
        showNotification('Lead deleted successfully');
        loadData();
      } catch (error) {
        showNotification('Error deleting lead: ' + error.message, 'error');
      }
    }
  };

  // Export functions
  const handleExportLeads = async () => {
    try {
      const data = await exportService.exportToJSON('leads');
      const csv = exportService.jsonToCSV(data);
      downloadCSV(csv, 'leads.csv');
      showNotification('Leads exported successfully');
    } catch (error) {
      showNotification('Error exporting leads: ' + error.message, 'error');
    }
  };

  const handleExportRegistrations = async () => {
    try {
      const data = await exportService.exportToJSON('registrations');
      const csv = exportService.jsonToCSV(data);
      downloadCSV(csv, 'user_registrations.csv');
      showNotification('Registrations exported successfully');
    } catch (error) {
      showNotification('Error exporting registrations: ' + error.message, 'error');
    }
  };

  const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filter functions
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.phone?.includes(searchTerm) ||
                         lead.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesLocation = locationFilter === 'all' || lead.preferredLocation === locationFilter;
    
    return matchesSearch && matchesStatus && matchesLocation;
  });

  const filteredRegistrations = registrations.filter(reg => {
    return reg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           reg.phone?.includes(searchTerm) ||
           reg.email?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      [LEAD_STATUS.NEW]: { variant: 'info', label: 'New' },
      [LEAD_STATUS.CONTACTED]: { variant: 'warning', label: 'Contacted' },
      [LEAD_STATUS.INTERESTED]: { variant: 'primary', label: 'Interested' },
      [LEAD_STATUS.CONVERTED]: { variant: 'success', label: 'Converted' },
      [LEAD_STATUS.CLOSED]: { variant: 'error', label: 'Closed' }
    };

    const config = statusConfig[status] || { variant: 'default', label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // Analytics cards
  const AnalyticsCard = ({ title, value, icon: Icon, color = 'blue' }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <NotificationContainer notifications={notifications} />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CRM Management</h1>
          <p className="text-gray-600">Manage leads, customers, and user registrations</p>
        </div>
        <div className="flex space-x-3">
          <Button
            onClick={() => setShowAddLeadModal(true)}
            className="flex items-center space-x-2"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add Lead</span>
          </Button>
        </div>
      </div>

      {/* Analytics Dashboard */}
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
          title="Contact Messages"
          value={contactMessages.length}
          icon={ChatBubbleLeftRightIcon}
          color="purple"
        />
        <AnalyticsCard
          title="User Registrations"
          value={registrations.length}
          icon={UserGroupIcon}
          color="orange"
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'leads', label: 'Leads', count: leads.length },
            { id: 'messages', label: 'Contact Messages', count: contactMessages.length },
            { id: 'registrations', label: 'User Registrations', count: registrations.length },
            { id: 'analytics', label: 'Analytics', count: null }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              {tab.count !== null && (
                <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'leads' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search
                </label>
                <div className="relative">
                  <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search leads..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All Status</option>
                  <option value={LEAD_STATUS.NEW}>New</option>
                  <option value={LEAD_STATUS.CONTACTED}>Contacted</option>
                  <option value={LEAD_STATUS.INTERESTED}>Interested</option>
                  <option value={LEAD_STATUS.CONVERTED}>Converted</option>
                  <option value={LEAD_STATUS.CLOSED}>Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All Locations</option>
                  {Array.from(new Set(leads.map(lead => lead.preferredLocation).filter(Boolean))).map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleExportLeads}
                  variant="outline"
                  className="flex items-center space-x-2"
                >
                  <ArrowDownTrayIcon className="h-4 w-4" />
                  <span>Export</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Leads Table */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lead
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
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
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                          <div className="text-sm text-gray-500">{lead.propertyType}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{lead.phone}</div>
                        <div className="text-sm text-gray-500">{lead.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {lead.preferredLocation}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lead.createdAt ? new Date(lead.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => {
                            setSelectedLead(lead);
                            setShowLeadModal(true);
                          }}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedLead(lead);
                            setShowInteractionModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <ChatBubbleLeftRightIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'registrations' && (
        <div className="space-y-6">
          {/* Search */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="flex space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search registrations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button
                onClick={handleExportRegistrations}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </div>
          </div>

          {/* Registrations Table */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preferences
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registered
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{reg.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{reg.phone}</div>
                        <div className="text-sm text-gray-500">{reg.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{reg.preferredLocation}</div>
                        <div className="text-sm text-gray-500">{reg.budgetRange}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {reg.registeredAt ? new Date(reg.registeredAt.seconds * 1000).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={reg.isActive ? 'success' : 'error'}>
                          {reg.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'messages' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="flex space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search messages..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Status</option>
                <option value={MESSAGE_STATUS.NEW}>New</option>
                <option value={MESSAGE_STATUS.IN_PROGRESS}>In Progress</option>
                <option value={MESSAGE_STATUS.RESOLVED}>Resolved</option>
                <option value={MESSAGE_STATUS.CLOSED}>Closed</option>
              </select>
            </div>
          </div>

          {/* Messages Table */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      From
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subject
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Message
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {contactMessages
                    .filter(message => {
                      const matchesSearch = !searchTerm || 
                        message.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        message.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        message.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        message.message?.toLowerCase().includes(searchTerm.toLowerCase());
                      
                      const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
                      
                      return matchesSearch && matchesStatus;
                    })
                    .map((message) => (
                    <tr key={message.id} className={!message.isRead ? 'bg-blue-50' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary-600">
                                {message.name?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {message.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {message.email}
                            </div>
                            {message.phone && (
                              <div className="text-sm text-gray-500">
                                {message.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {message.subject}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {message.message}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {message.createdAt?.toDate ? 
                          message.createdAt.toDate().toLocaleDateString() : 
                          'N/A'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          color={
                            message.status === MESSAGE_STATUS.NEW ? 'blue' :
                            message.status === MESSAGE_STATUS.IN_PROGRESS ? 'yellow' :
                            message.status === MESSAGE_STATUS.RESOLVED ? 'green' :
                            'gray'
                          }
                        >
                          {message.status?.replace('_', ' ').toUpperCase() || 'NEW'}
                        </Badge>
                        {!message.isRead && (
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Unread
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedLead(message);
                              setShowLeadModal(true);
                            }}
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Button>
                          {!message.isRead && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  await contactService.markAsRead(message.id);
                                  showNotification('Message marked as read');
                                  loadData();
                                } catch (error) {
                                  showNotification('Error marking as read: ' + error.message, 'error');
                                }
                              }}
                            >
                              Mark Read
                            </Button>
                          )}
                          <select
                            value={message.status || MESSAGE_STATUS.NEW}
                            onChange={async (e) => {
                              try {
                                await contactService.updateStatus(message.id, e.target.value);
                                showNotification('Status updated');
                                loadData();
                              } catch (error) {
                                showNotification('Error updating status: ' + error.message, 'error');
                              }
                            }}
                            className="text-xs border border-gray-300 rounded px-2 py-1"
                          >
                            <option value={MESSAGE_STATUS.NEW}>New</option>
                            <option value={MESSAGE_STATUS.IN_PROGRESS}>In Progress</option>
                            <option value={MESSAGE_STATUS.RESOLVED}>Resolved</option>
                            <option value={MESSAGE_STATUS.CLOSED}>Closed</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Distribution */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Leads by Status</h3>
              <div className="space-y-3">
                {Object.entries(analytics.byStatus || {}).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 capitalize">{status}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-600 h-2 rounded-full" 
                          style={{ width: `${(count / analytics.total) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-8">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Distribution */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Leads by Location</h3>
              <div className="space-y-3">
                {Object.entries(analytics.byLocation || {}).map(([location, count]) => (
                  <div key={location} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{location}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${(count / analytics.total) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-8">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      <Modal
        isOpen={showAddLeadModal}
        onClose={() => setShowAddLeadModal(false)}
        title="Add New Lead"
        size="lg"
      >
        <form onSubmit={handleAddLead} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <Input
                type="text"
                value={newLead.name}
                onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone *
              </label>
              <Input
                type="tel"
                value={newLead.phone}
                onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <Input
                type="email"
                value={newLead.email}
                onChange={(e) => setNewLead({...newLead, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                WhatsApp
              </label>
              <Input
                type="tel"
                value={newLead.whatsapp}
                onChange={(e) => setNewLead({...newLead, whatsapp: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preferred Location
              </label>
              <Input
                type="text"
                value={newLead.preferredLocation}
                onChange={(e) => setNewLead({...newLead, preferredLocation: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Budget Range
              </label>
              <Input
                type="text"
                value={newLead.budgetRange}
                onChange={(e) => setNewLead({...newLead, budgetRange: e.target.value})}
                placeholder="e.g., 5000-10000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Property Type
              </label>
              <select
                value={newLead.propertyType}
                onChange={(e) => setNewLead({...newLead, propertyType: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="rent">Rent</option>
                <option value="pg">PG</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <select
                value={newLead.source}
                onChange={(e) => setNewLead({...newLead, source: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="website">Website</option>
                <option value="referral">Referral</option>
                <option value="walk_in">Walk-in</option>
                <option value="phone">Phone</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={newLead.notes}
              onChange={(e) => setNewLead({...newLead, notes: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddLeadModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Lead
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lead Details Modal */}
      <Modal
        isOpen={showLeadModal}
        onClose={() => setShowLeadModal(false)}
        title="Lead Details"
        size="lg"
      >
        {selectedLead && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <UserGroupIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-900">{selectedLead.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-900">{selectedLead.phone}</span>
                  </div>
                  {selectedLead.email && (
                    <div className="flex items-center space-x-3">
                      <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                      <span className="text-sm text-gray-900">{selectedLead.email}</span>
                    </div>
                  )}
                  {selectedLead.whatsapp && (
                    <div className="flex items-center space-x-3">
                      <PhoneIcon className="h-5 w-5 text-gray-400" />
                      <span className="text-sm text-gray-900">WhatsApp: {selectedLead.whatsapp}</span>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Preferences</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <MapPinIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm text-gray-900">{selectedLead.preferredLocation || 'Not specified'}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">Budget:</span>
                    <span className="text-sm text-gray-900">{selectedLead.budgetRange || 'Not specified'}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">Type:</span>
                    <span className="text-sm text-gray-900 capitalize">{selectedLead.propertyType}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">Source:</span>
                    <span className="text-sm text-gray-900 capitalize">{selectedLead.source}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Status Management</h4>
              <div className="flex space-x-2">
                {Object.values(LEAD_STATUS).map(status => (
                  <button
                    key={status}
                    onClick={() => handleUpdateLeadStatus(selectedLead.id, status)}
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedLead.status === status
                        ? 'bg-primary-100 text-primary-800'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {selectedLead.notes && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">Notes</h4>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">{selectedLead.notes}</p>
              </div>
            )}

            {selectedLead.interactions && selectedLead.interactions.length > 0 && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Interaction History</h4>
                <div className="space-y-3">
                  {selectedLead.interactions.map((interaction, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-md">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-900 capitalize">{interaction.type}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(interaction.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {interaction.notes && (
                        <p className="text-sm text-gray-700 mt-1">{interaction.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add Interaction Modal */}
      <Modal
        isOpen={showInteractionModal}
        onClose={() => setShowInteractionModal(false)}
        title="Add Interaction"
        size="md"
      >
        <form onSubmit={handleAddInteraction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Interaction Type
            </label>
            <select
              value={newInteraction.type}
              onChange={(e) => setNewInteraction({...newInteraction, type: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="call">Phone Call</option>
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="meeting">Meeting</option>
              <option value="note">Note</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={newInteraction.notes}
              onChange={(e) => setNewInteraction({...newInteraction, notes: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter interaction details..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Follow-up Date (Optional)
            </label>
            <Input
              type="date"
              value={newInteraction.followUpDate}
              onChange={(e) => setNewInteraction({...newInteraction, followUpDate: e.target.value})}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowInteractionModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Interaction
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CRMManagement;
