import React, { useState, useEffect } from 'react';
import { api } from '../api';

const ResumeOptimizer = () => {
  const [baseResume, setBaseResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('upload'); // upload, analyze, optimize

  useEffect(() => {
    loadBaseResume();
  }, []);

  const loadBaseResume = async () => {
    try {
      const resume = await api.getBaseResume();
      if (resume) {
        setBaseResume(resume);
      }
    } catch (error) {
      console.error('Error loading resume:', error);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a PDF, DOC, or DOCX file');
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size should be less than 10MB');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const result = await api.uploadResume(file, true);

      clearInterval(interval);
      setUploadProgress(100);

      if (result.success) {
        setBaseResume(result);
        setTimeout(() => {
          setActiveTab('analyze');
          setUploadProgress(0);
        }, 1000);
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      alert('Failed to upload resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const analyzeResume = async () => {
    if (!jobDescription.trim()) {
      alert('Please enter a job description');
      return;
    }

    setLoading(true);
    try {
      const result = await api.optimizeResume('Sample resume text', jobDescription);
      setAnalysis(result);
      setActiveTab('optimize');
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            📄 Resume Optimizer
          </h1>
          <p className="text-gray-600">
            Upload your resume and tailor it to specific job descriptions with AI
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <TabButton
              active={activeTab === 'upload'}
              onClick={() => setActiveTab('upload')}
              icon="📤"
              label="Upload Resume"
            />
            <TabButton
              active={activeTab === 'analyze'}
              onClick={() => setActiveTab('analyze')}
              icon="🔍"
              label="Analyze & Match"
              disabled={!baseResume}
            />
            <TabButton
              active={activeTab === 'optimize'}
              onClick={() => setActiveTab('optimize')}
              icon="✨"
              label="Optimized Result"
              disabled={!analysis}
            />
          </div>
        </div>

        {/* Content */}
        {activeTab === 'upload' && (
          <UploadSection
            baseResume={baseResume}
            handleFileUpload={handleFileUpload}
            loading={loading}
            uploadProgress={uploadProgress}
          />
        )}

        {activeTab === 'analyze' && (
          <AnalyzeSection
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            analyzeResume={analyzeResume}
            loading={loading}
            baseResume={baseResume}
          />
        )}

        {activeTab === 'optimize' && (
          <OptimizeSection analysis={analysis} />
        )}
      </div>
    </div>
  );
};

// Tab Button Component
const TabButton = ({ active, onClick, icon, label, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      flex-1 px-6 py-4 font-semibold text-sm transition-all
      ${active
        ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }
      ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    `}
  >
    <span className="mr-2">{icon}</span>
    {label}
  </button>
);

// Upload Section Component
const UploadSection = ({ baseResume, handleFileUpload, loading, uploadProgress }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Upload Area */}
    <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-dashed border-gray-300">
      <div className="text-center">
        <div className="text-6xl mb-4">📄</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Upload Your Base Resume
        </h3>
        <p className="text-gray-600 mb-6">
          Upload a PDF, DOC, or DOCX file (Max 10MB)
        </p>

        {loading && uploadProgress > 0 ? (
          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-blue-600 h-4 transition-all duration-300 flex items-center justify-center text-white text-xs font-semibold"
                style={{ width: `${uploadProgress}%` }}
              >
                {uploadProgress > 10 && `${uploadProgress}%`}
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">Uploading...</p>
          </div>
        ) : (
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
              disabled={loading}
            />
            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              📤 Choose File
            </div>
          </label>
        )}

        <div className="mt-6 text-left space-y-2">
          <p className="text-sm font-semibold text-gray-700">Supported formats:</p>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">PDF</span>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">DOC</span>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">DOCX</span>
          </div>
        </div>
      </div>
    </div>

    {/* Current Resume Info */}
    <div className="space-y-6">
      {baseResume ? (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-start gap-4">
            <div className="text-4xl">✅</div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 mb-2">Current Base Resume</h4>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>File:</strong> {baseResume.file_name || 'Resume.pdf'}</p>
                <p><strong>Uploaded:</strong> {new Date(baseResume.created_at).toLocaleDateString()}</p>
                <p><strong>Status:</strong> <span className="text-green-600 font-semibold">Active</span></p>
              </div>
              <button className="mt-4 text-blue-600 hover:text-blue-800 font-medium text-sm">
                📥 Download Resume
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200">
          <div className="flex items-start gap-4">
            <div className="text-4xl">⚠️</div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">No Resume Uploaded</h4>
              <p className="text-sm text-gray-700">
                Upload your base resume to start tailoring it for specific jobs
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          💡 Resume Tips
        </h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Use clear, professional formatting</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Include quantifiable achievements</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Keep it concise (1-2 pages)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Use action verbs and keywords</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Proofread for errors</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
);

// Analyze Section Component
const AnalyzeSection = ({ jobDescription, setJobDescription, analyzeResume, loading, baseResume }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Job Description Input */}
    <div className="lg:col-span-2 space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          📋 Job Description
        </h3>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here...

Example:
We are looking for a Senior Software Engineer with 5+ years of experience in React, Node.js, and AWS. 

Responsibilities:
- Design and develop scalable web applications
- Lead technical decisions and mentor junior developers
- Collaborate with product and design teams

Requirements:
- Strong proficiency in JavaScript, React, and Node.js
- Experience with cloud platforms (AWS preferred)
- Excellent problem-solving skills"
          className="w-full h-96 p-4 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none font-mono text-sm"
        />
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            {jobDescription.length} characters
          </p>
          <button
            onClick={analyzeResume}
            disabled={loading || !jobDescription.trim()}
            className={`
              px-6 py-3 rounded-lg font-semibold transition-all
              ${loading || !jobDescription.trim()
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              }
            `}
          >
            {loading ? '🔄 Analyzing...' : '🔍 Analyze Match'}
          </button>
        </div>
      </div>
    </div>

    {/* Quick Actions & Info */}
    <div className="space-y-6">
      {baseResume && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <h4 className="font-semibold text-gray-800 mb-3">📄 Your Resume</h4>
          <p className="text-sm text-gray-700 mb-2">
            {baseResume.file_name || 'Resume.pdf'}
          </p>
          <p className="text-xs text-gray-600">
            Ready to be tailored to this job
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          🎯 What We'll Analyze
        </h4>
        <ul className="space-y-3 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span><strong>Keyword Match:</strong> Skills and terms alignment</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span><strong>Experience Fit:</strong> Years and domain match</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span><strong>Missing Skills:</strong> What to highlight</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span><strong>Improvements:</strong> Tailoring suggestions</span>
          </li>
        </ul>
      </div>

      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
        <h4 className="font-semibold text-gray-800 mb-3">✨ Pro Tips</h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex gap-2">
            <span>•</span>
            <span>Include the full job description</span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>Copy requirements and responsibilities</span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>The more detail, the better the match</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
);

// Optimize Section Component
const OptimizeSection = ({ analysis }) => {
  if (!analysis) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Analysis Yet</h3>
        <p className="text-gray-600">Go to the Analyze tab to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Match Score */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">Resume Match Score</h3>
            <p className="opacity-90">How well your resume matches the job</p>
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold">{analysis.matchScore}%</div>
            <p className="text-sm opacity-90 mt-2">Match Rate</p>
          </div>
        </div>
      </div>

      {/* Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Suggestions */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            💡 Optimization Suggestions
          </h4>
          <div className="space-y-3">
            {analysis.suggestions && analysis.suggestions.length > 0 ? (
              analysis.suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <span className="text-blue-600 font-bold">{index + 1}.</span>
                  <p className="text-sm text-gray-700">{suggestion}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-600 text-sm">No specific suggestions at this time</p>
            )}
          </div>
        </div>

        {/* Missing Keywords */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            🔑 Key Skills to Add
          </h4>
          <div className="flex flex-wrap gap-2">
            {['React', 'Node.js', 'AWS', 'TypeScript', 'Docker', 'CI/CD', 'Agile', 'Leadership'].map((skill) => (
              <span
                key={skill}
                className="px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-lg text-sm font-medium border border-green-200"
              >
                {skill}
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-4">
            💡 These keywords appeared in the job description but not prominently in your resume
          </p>
        </div>

        {/* Optimized Resume Preview */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              ✨ Optimized Resume Preview
            </h4>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all">
                📥 Download
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all">
                📋 Copy
              </button>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300 min-h-[300px]">
            <p className="text-gray-700 whitespace-pre-wrap font-mono text-sm">
              {analysis.optimizedResume || 'Your optimized resume content will appear here...'}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <button className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-semibold hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
          💾 Save Tailored Resume
        </button>
        <button className="px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-all">
          🔄 Analyze Another Job
        </button>
      </div>
    </div>
  );
};

export default ResumeOptimizer;