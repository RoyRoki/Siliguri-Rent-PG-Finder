import React from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const LeadForm = ({ 
  lead, 
  setLead, 
  onSubmit, 
  onCancel, 
  isLoading = false,
  title = "Lead Form"
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(lead);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name *
          </label>
          <Input
            type="text"
            value={lead.name}
            onChange={(e) => setLead({...lead, name: e.target.value})}
            required
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone *
          </label>
          <Input
            type="tel"
            value={lead.phone}
            onChange={(e) => setLead({...lead, phone: e.target.value})}
            required
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <Input
            type="email"
            value={lead.email}
            onChange={(e) => setLead({...lead, email: e.target.value})}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            WhatsApp
          </label>
          <Input
            type="tel"
            value={lead.whatsapp}
            onChange={(e) => setLead({...lead, whatsapp: e.target.value})}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Preferred Location
          </label>
          <Input
            type="text"
            value={lead.preferredLocation}
            onChange={(e) => setLead({...lead, preferredLocation: e.target.value})}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Budget Range
          </label>
          <Input
            type="text"
            value={lead.budgetRange}
            onChange={(e) => setLead({...lead, budgetRange: e.target.value})}
            placeholder="e.g., 5000-10000"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Property Type
          </label>
          <select
            value={lead.propertyType}
            onChange={(e) => setLead({...lead, propertyType: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
            disabled={isLoading}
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
            value={lead.source}
            onChange={(e) => setLead({...lead, source: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
            disabled={isLoading}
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
          value={lead.notes}
          onChange={(e) => setLead({...lead, notes: e.target.value})}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
          disabled={isLoading}
        />
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : 'Save Lead'}
        </Button>
      </div>
    </form>
  );
};

export default LeadForm;
