import React, { useState } from 'react';
import { api } from '../api';

const AIResponseWriter = () => {
  const [messageType, setMessageType] = useState('networking');
  const [context, setContext] = useState('');
  const [keyPoints, setKeyPoints] = useState('');
  const [tone, setTone] = useState('professional');
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);

  const messageTypes = [
    { id: 'networking', label: 'Networking', icon: '🤝', description: 'Connect with professionals' },
    { id: 'followup', label: 'Follow Up', icon: '📧', description: 'After interview or application' },
    { id: 'thankyou', label: 'Thank You', icon: '🙏', description: 'Post-interview gratitude' },
    { id: 'inquiry', label: 'Job Inquiry', icon: '💼', description: 'Ask about opportunities' },
    { id: 'referral', label: 'Referral Request', icon: '🔗', description: 'Request introduction' },
    { id: 'acceptance', label: 'Offer Accept', icon: '✅', description: 'Accept job offer' }
  ];

  const handleGenerate = async () => {
    if (!context.trim()) {
      alert('Please provide some context');
      return;
    }

    setLoading(true);
    try {
      const result = await api.generateResponse(context, messageType, keyPoints);
      setResponses(result.responses || []);
    } catch (error) {
      console.error('Error generating response:', error);
      alert('Failed to generate responses');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            💬 AI Response Writer
          </h1>
          <p className="text-gray-600">
            Generate professional LinkedIn messages and responses powered by AI
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input */}
          <div className="lg:col-span-2 space-y-6">
            {/* Message Type Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                📝 Message Type
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {messageTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setMessageType(type.id)}
                    className={`
                      p-4 rounded-xl text-left transition-all border-2
                      ${messageType === type.id
                        ? 'bg-blue-50 border-blue-500'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="text-2xl mb-1">{type.icon}</div>
                    <div className="font-semibold text-sm text-gray-800">{type.label}</div>
                    <div className="text-xs text-gray-600 mt-1">{type.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Context Input */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                📋 Context
              </h3>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Provide context for your message...

Example: I recently interviewed for the Senior Developer position at your company and wanted to follow up on the status."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                rows="6"
              />
            </div>

            {/* Key Points */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                🎯 Key Points (Optional)
              </h3>
              <textarea
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
                placeholder="Any specific points you want to mention...

Example:
- Mentioned my React experience
- Asked about team structure
- Expressed interest in the project"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                rows="4"
              />
            </div>

            {/* Tone Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                🎭 Tone
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {['professional', 'friendly', 'formal'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={`
                      px-4 py-2 rounded-lg font-medium text-sm transition-all
                      ${tone === t
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }
                    `}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !context.trim()}
              className={`
                w-full py-4 rounded-xl font-bold text-lg transition-all
                ${loading || !context.trim()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 shadow-lg hover:shadow-xl transform hover:-translate-y-1'
                }
              `}
            >
              {loading ? '✨ Generating...' : '✨ Generate Responses'}
            </button>
          </div>

          {/* Right Panel - Generated Responses */}
          <div className="lg:col-span-3">
            {responses.length > 0 ? (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">
                  💌 Generated Responses
                </h3>
                {responses.map((response, index) => (
                  <div key={index} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                        Option {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(response)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all text-sm"
                        >
                          📋 Copy
                        </button>
                        <button
                          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-all text-sm"
                        >
                          💾 Save
                        </button>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                        {response}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {response.split(' ').length} words • {response.length} characters
                      </span>
                      <div className="flex gap-2">
                        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                          👍 Like
                        </button>
                        <button className="text-sm text-gray-600 hover:text-gray-800 font-medium">
                          🔄 Regenerate
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 border-2 border-dashed border-gray-300 text-center h-full flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Ready to Generate Responses
                </h3>
                <p className="text-gray-600 max-w-md">
                  Select a message type, provide context, and let AI craft the perfect LinkedIn message for you
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIResponseWriter;