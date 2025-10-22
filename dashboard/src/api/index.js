// src/api/index.js
const API_BASE_URL = 'http://localhost:5000/api';

export const api = {
  // Jobs
  getJobs: async (userId = 1, status = null) => {
    const url = new URL(`${API_BASE_URL}/jobs`);  // Note the backticks!
    url.searchParams.append('userId', userId);
    if (status) url.searchParams.append('status', status);

    const response = await fetch(url);
    return response.json();
  },

  createJob: async (jobData) => {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobData)
    });
    return response.json();
  },

  updateJob: async (jobId, updates) => {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return response.json();
  },

  deleteJob: async (jobId) => {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  // Resume
  uploadResume: async (file, isBaseResume = true) => {
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('isBaseResume', isBaseResume ? '1' : '0');

    const response = await fetch(`${API_BASE_URL}/resume/upload`, {
      method: 'POST',
      body: formData
    });
    return response.json();
  },

  getBaseResume: async (userId = 1) => {
    const response = await fetch(`${API_BASE_URL}/resume/base?userId=${userId}`);
    return response.json();
  },

  // Analytics
  getAnalyticsDashboard: async (userId = 1) => {
    const response = await fetch(`${API_BASE_URL}/analytics/dashboard?userId=${userId}`);
    return response.json();
  },

  getSuccessRate: async (userId = 1) => {
    const response = await fetch(`${API_BASE_URL}/analytics/success-rate?userId=${userId}`);
    return response.json();
  },

  // Salary
  researchSalary: async (data) => {
    const response = await fetch(`${API_BASE_URL}/salary/research`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  getSalaryScripts: async (currentOffer, targetSalary, experience) => {
    const response = await fetch(
      `${API_BASE_URL}/salary/scripts?currentOffer=${currentOffer}&targetSalary=${targetSalary}&experience=${experience}`
    );
    return response.json();
  },

  // Network
  getConnections: async (userId = 1, status = null) => {
    const url = new URL(`${API_BASE_URL}/network/connections`);
    url.searchParams.append('userId', userId);
    if (status) url.searchParams.append('status', status);

    const response = await fetch(url);
    return response.json();
  },

  addConnection: async (connectionData) => {
    const response = await fetch(`${API_BASE_URL}/network/connections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(connectionData)
    });
    return response.json();
  },

  generateConnectionMessage: async (targetProfile, messageType) => {
    const response = await fetch(`${API_BASE_URL}/network/generate-message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetProfile, messageType })
    });
    return response.json();
  },

  // AI
  optimizeResume: async (resumeText, jobDescription) => {
    const response = await fetch(`${API_BASE_URL}/ai/optimize-resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText, jobDescription })
    });
    return response.json();
  },

  generateCoverLetter: async (jobTitle, company, jobDescription, tone) => {
    const response = await fetch(`${API_BASE_URL}/ai/generate-cover-letter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobTitle, company, jobDescription, tone })
    });
    return response.json();
  },

  generateResponse: async (context, messageType, keyPoints) => {
    const response = await fetch(`${API_BASE_URL}/ai/generate-response`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ context, messageType, keyPoints })
    });
    return response.json();
  }
};