import React from 'react';
import { 
  UserGroupIcon, 
  PhoneIcon, 
  EnvelopeIcon, 
  MapPinIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import Badge from '../../../components/ui/Badge';
import { LEAD_STATUS } from '../../../services/crmService';

const LeadDetails = ({ 
  lead, 
  onStatusUpdate, 
  onAddInteraction,
  onEdit 
}) => {
  if (!lead) return null;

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

  return (
    <div className="space-y-6">
      {/* Header with Status */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">{lead.name}</h3>
          <p className="text-sm text-gray-500">Lead ID: {lead.id}</p>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      {/* Contact Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h4>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <UserGroupIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-900">{lead.name}</span>
            </div>
            <div className="flex items-center space-x-3">
              <PhoneIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-900">{lead.phone}</span>
            </div>
            {lead.email && (
              <div className="flex items-center space-x-3">
                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-900">{lead.email}</span>
              </div>
            )}
            {lead.whatsapp && (
              <div className="flex items-center space-x-3">
                <PhoneIcon className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-900">WhatsApp: {lead.whatsapp}</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-medium text-gray-900 mb-4">Preferences</h4>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <MapPinIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-900">{lead.preferredLocation || 'Not specified'}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">Budget:</span>
              <span className="text-sm text-gray-900">{lead.budgetRange || 'Not specified'}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">Type:</span>
              <span className="text-sm text-gray-900 capitalize">{lead.propertyType}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">Source:</span>
              <span className="text-sm text-gray-900 capitalize">{lead.source}</span>
            </div>
            <div className="flex items-center space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-500">Created:</span>
              <span className="text-sm text-gray-900">
                {lead.createdAt ? new Date(lead.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Management */}
      <div>
        <h4 className="text-lg font-medium text-gray-900 mb-4">Status Management</h4>
        <div className="flex flex-wrap gap-2">
          {Object.values(LEAD_STATUS).map(status => (
            <button
              key={status}
              onClick={() => onStatusUpdate(lead.id, status)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                lead.status === status
                  ? 'bg-primary-100 text-primary-800'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      {lead.notes && (
        <div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">Notes</h4>
          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">{lead.notes}</p>
        </div>
      )}

      {/* Interaction History */}
      {lead.interactions && lead.interactions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-gray-900">Interaction History</h4>
            <button
              onClick={() => onAddInteraction(lead)}
              className="flex items-center space-x-1 text-sm text-primary-600 hover:text-primary-800"
            >
              <ChatBubbleLeftRightIcon className="h-4 w-4" />
              <span>Add Interaction</span>
            </button>
          </div>
          <div className="space-y-3">
            {lead.interactions.map((interaction, index) => (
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
                {interaction.followUpDate && (
                  <p className="text-xs text-gray-500 mt-1">
                    Follow-up: {new Date(interaction.followUpDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No interactions message */}
      {(!lead.interactions || lead.interactions.length === 0) && (
        <div className="text-center py-8">
          <ChatBubbleLeftRightIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No interactions recorded yet</p>
          <button
            onClick={() => onAddInteraction(lead)}
            className="text-primary-600 hover:text-primary-800 text-sm font-medium"
          >
            Add first interaction
          </button>
        </div>
      )}
    </div>
  );
};

export default LeadDetails;
