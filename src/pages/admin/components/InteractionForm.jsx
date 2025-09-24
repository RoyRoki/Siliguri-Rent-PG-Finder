import React from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const InteractionForm = ({ 
  interaction, 
  setInteraction, 
  onSubmit, 
  onCancel, 
  isLoading = false,
  leadName = ""
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(interaction);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {leadName && (
        <div className="bg-blue-50 p-3 rounded-md">
          <p className="text-sm text-blue-800">
            Adding interaction for: <span className="font-medium">{leadName}</span>
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Interaction Type *
        </label>
        <select
          value={interaction.type}
          onChange={(e) => setInteraction({...interaction, type: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
          required
          disabled={isLoading}
        >
          <option value="">Select interaction type</option>
          <option value="call">Phone Call</option>
          <option value="email">Email</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="meeting">Meeting</option>
          <option value="note">Note</option>
          <option value="follow_up">Follow-up</option>
          <option value="proposal">Proposal Sent</option>
          <option value="contract">Contract Discussion</option>
          <option value="objection">Objection Handling</option>
          <option value="closing">Closing Discussion</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes *
        </label>
        <textarea
          value={interaction.notes}
          onChange={(e) => setInteraction({...interaction, notes: e.target.value})}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
          placeholder="Enter interaction details, outcome, next steps..."
          required
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Follow-up Date
          </label>
          <Input
            type="date"
            value={interaction.followUpDate}
            onChange={(e) => setInteraction({...interaction, followUpDate: e.target.value})}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={interaction.priority || 'medium'}
            onChange={(e) => setInteraction({...interaction, priority: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
            disabled={isLoading}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Outcome
        </label>
        <select
          value={interaction.outcome || ''}
          onChange={(e) => setInteraction({...interaction, outcome: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
          disabled={isLoading}
        >
          <option value="">Select outcome</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
          <option value="no_answer">No Answer</option>
          <option value="callback_requested">Callback Requested</option>
          <option value="meeting_scheduled">Meeting Scheduled</option>
          <option value="proposal_requested">Proposal Requested</option>
          <option value="contract_sent">Contract Sent</option>
          <option value="deal_closed">Deal Closed</option>
        </select>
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
          {isLoading ? 'Saving...' : 'Add Interaction'}
        </Button>
      </div>
    </form>
  );
};

export default InteractionForm;
