import React, { useState, useEffect } from 'react';
import { api } from '../api';

const NetworkAutomation = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('connections'); // connections, generator, outreach
  const [filterStatus, setFilterStatus] = useState('all');
  const [showMessageGenerator, setShowMessageGenerator] = useState(false);

  const [targetProfile, setTargetProfile] = useState({
    name: '',
    company: '',
    title: '',
    field: '',
    linkedinUrl: ''
  });

  const [generatedMessages, setGeneratedMessages] = useState([]);
  const [outreachCampaign, setOutreachCampaign] = useState({
    targetRole: '',
    targetCompanies: '',
    messageTemplate: '',
    dailyLimit: 10
  });

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      const data = await api.getConnections(1, filterStatus === 'all' ? null : filterStatus);
      setConnections(data);
    } catch (error) {
      console.error('Error loading connections:', error);
    }
  };

  const generateConnectionMessage = async () => {
    if (!targetProfile.name || !targetProfile.company) {
      alert('Please fill in name and company');
      return;
    }

    setLoading(true);
    try {
      const result = await api.generateConnectionMessage(targetProfile, 'connection');
      setGeneratedMessages(result.messages || []);
    } catch (error) {
      console.error('Error generating message:', error);
      alert('Failed to generate messages');
    } finally {
      setLoading(false);
    }
  };

  const addConnection = async (profile) => {
    try {
      await api.addConnection({
        linkedinProfileUrl: profile.linkedinUrl,
        fullName: profile.name,
        company: profile.company,
        title: profile.title,
        status: 'pending'
      });

      // Reload connections after adding
      await loadConnections();
      alert('Connection request sent successfully!');
    } catch (error) {
      console.error('Error adding connection:', error);
      alert('Failed to send connection request');
    }
  };

  const renderConnectionsTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Your Connections</h3>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded px-3 py-1"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
        </select>
      </div>

      <div className="grid gap-4">
        {connections.map((connection) => (
          <div key={connection.id} className="border rounded p-4 bg-white shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-medium">{connection.fullName}</h4>
                <p className="text-gray-600">{connection.title} at {connection.company}</p>
                <p className="text-sm text-gray-500">Status: {connection.status}</p>
              </div>
              <a
                href={connection.linkedinProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                View Profile
              </a>
            </div>
          </div>
        ))}
      </div>

      {connections.length === 0 && (
        <p className="text-gray-500 text-center py-8">No connections found</p>
      )}
    </div>
  );

  const renderMessageGenerator = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">AI Message Generator</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name *</label>
          <input
            type="text"
            value={targetProfile.name}
            onChange={(e) => setTargetProfile(prev => ({ ...prev, name: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter person's name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Company *</label>
          <input
            type="text"
            value={targetProfile.company}
            onChange={(e) => setTargetProfile(prev => ({ ...prev, company: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter company name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            type="text"
            value={targetProfile.title}
            onChange={(e) => setTargetProfile(prev => ({ ...prev, title: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter job title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Field</label>
          <input
            type="text"
            value={targetProfile.field}
            onChange={(e) => setTargetProfile(prev => ({ ...prev, field: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter field/industry"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">LinkedIn URL</label>
          <input
            type="url"
            value={targetProfile.linkedinUrl}
            onChange={(e) => setTargetProfile(prev => ({ ...prev, linkedinUrl: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter LinkedIn profile URL"
          />
        </div>
      </div>

      <button
        onClick={generateConnectionMessage}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Generating...' : 'Generate Messages'}
      </button>

      {generatedMessages.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium">Generated Messages:</h4>
          {generatedMessages.map((message, index) => (
            <div key={index} className="border rounded p-3 bg-gray-50">
              <p className="mb-2">{message}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(message)}
                  className="text-sm bg-gray-200 px-2 py-1 rounded hover:bg-gray-300"
                >
                  Copy
                </button>
                <button
                  onClick={() => addConnection({ ...targetProfile, message })}
                  className="text-sm bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                >
                  Send Connection
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderOutreachTab = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Outreach Campaign</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Target Role</label>
          <input
            type="text"
            value={outreachCampaign.targetRole}
            onChange={(e) => setOutreachCampaign(prev => ({ ...prev, targetRole: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g., Software Engineer, Product Manager"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Target Companies</label>
          <input
            type="text"
            value={outreachCampaign.targetCompanies}
            onChange={(e) => setOutreachCampaign(prev => ({ ...prev, targetCompanies: e.target.value }))}
            className="w-full border rounded px-3 py-2"
            placeholder="Comma-separated list of companies"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Message Template</label>
          <textarea
            value={outreachCampaign.messageTemplate}
            onChange={(e) => setOutreachCampaign(prev => ({ ...prev, messageTemplate: e.target.value }))}
            className="w-full border rounded px-3 py-2 h-32"
            placeholder="Your personalized message template..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Daily Limit</label>
          <input
            type="number"
            value={outreachCampaign.dailyLimit}
            onChange={(e) => setOutreachCampaign(prev => ({ ...prev, dailyLimit: parseInt(e.target.value) }))}
            className="w-full border rounded px-3 py-2"
            min="1"
            max="50"
          />
        </div>

        <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
          Start Campaign
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Network Automation</h1>
        <p className="text-gray-600">Automate your LinkedIn networking and outreach</p>
      </div>

      <div className="mb-6">
        <nav className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { id: 'connections', label: 'Connections' },
            { id: 'generator', label: 'Message Generator' },
            { id: 'outreach', label: 'Outreach Campaign' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-md transition-colors ${activeTab === tab.id
                ? 'bg-white shadow-sm text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        {activeTab === 'connections' && renderConnectionsTab()}
        {activeTab === 'generator' && renderMessageGenerator()}
        {activeTab === 'outreach' && renderOutreachTab()}
      </div>
    </div>
  );
};

export default NetworkAutomation;