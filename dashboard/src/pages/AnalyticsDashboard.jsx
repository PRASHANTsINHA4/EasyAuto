import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Area, AreaChart
} from 'recharts';
import { api } from '../api';

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [successRate, setSuccessRate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30days');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [analyticsData, successData] = await Promise.all([
        api.getAnalyticsDashboard(),
        api.getSuccessRate()
      ]);
      setAnalytics(analyticsData);
      setSuccessRate(successData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics || !successRate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-4">No Data Yet</h2>
            <p className="text-gray-600 mb-6">Start applying to jobs to see your analytics!</p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const statusData = [
    { name: 'Applied', value: analytics.stats.pending || 0, color: '#3b82f6' },
    { name: 'Interviewing', value: analytics.stats.interviews || 0, color: '#10b981' },
    { name: 'Offers', value: analytics.stats.offers || 0, color: '#8b5cf6' },
    { name: 'Rejected', value: analytics.stats.rejections || 0, color: '#ef4444' },
  ].filter(item => item.value > 0);

  // Prepare application timeline data
  const timelineData = analytics.recentApplications.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    applications: item.count
  })).reverse();

  // Calculate additional metrics
  const totalApplications = analytics.stats.total_applications || 0;
  const responseRate = totalApplications > 0
    ? (((analytics.stats.interviews || 0) + (analytics.stats.offers || 0) + (analytics.stats.rejections || 0)) / totalApplications * 100).toFixed(1)
    : 0;

  const avgResponseTime = analytics.avgResponseTime || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            📊 Analytics Dashboard
          </h1>
          <p className="text-gray-600">
            Track your job search performance and insights
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Applications"
            value={totalApplications}
            icon="📨"
            gradient="from-blue-500 to-blue-600"
            subtitle="All time"
          />
          <MetricCard
            title="Interview Rate"
            value={`${successRate.interviewRate}%`}
            icon="🎯"
            gradient="from-green-500 to-green-600"
            subtitle={`${successRate.interviews} interviews`}
          />
          <MetricCard
            title="Response Rate"
            value={`${responseRate}%`}
            icon="📬"
            gradient="from-purple-500 to-purple-600"
            subtitle="Companies responded"
          />
          <MetricCard
            title="Avg Response Time"
            value={`${Math.round(avgResponseTime)}h`}
            icon="⏱️"
            gradient="from-orange-500 to-orange-600"
            subtitle="Time to hear back"
          />
        </div>

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Application Timeline */}
          <ChartCard title="Application Timeline" subtitle="Applications over time">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorApplications)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Application Status Breakdown */}
          <ChartCard title="Application Status" subtitle="Current status distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Top Companies */}
          <ChartCard title="Top Companies" subtitle="Most applications sent">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topCompanies.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" stroke="#6b7280" style={{ fontSize: '12px' }} />
                <YAxis
                  dataKey="company"
                  type="category"
                  width={100}
                  stroke="#6b7280"
                  style={{ fontSize: '11px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="applications" fill="#3b82f6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Success Funnel */}
          <ChartCard title="Application Funnel" subtitle="Conversion at each stage">
            <div className="space-y-4 p-4">
              <FunnelStep
                label="Applications Sent"
                value={totalApplications}
                percentage={100}
                color="bg-blue-500"
              />
              <FunnelStep
                label="Responses Received"
                value={(analytics.stats.interviews || 0) + (analytics.stats.offers || 0) + (analytics.stats.rejections || 0)}
                percentage={parseFloat(responseRate)}
                color="bg-purple-500"
              />
              <FunnelStep
                label="Interviews Scheduled"
                value={successRate.interviews}
                percentage={successRate.interviewRate}
                color="bg-green-500"
              />
              <FunnelStep
                label="Offers Received"
                value={successRate.offers}
                percentage={successRate.offerRate}
                color="bg-yellow-500"
              />
            </div>
          </ChartCard>
        </div>

        {/* Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Key Insights */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              💡 Key Insights
            </h3>
            <div className="space-y-3">
              <InsightItem
                text={`You're averaging ${(totalApplications / 30).toFixed(1)} applications per day`}
                type={totalApplications / 30 > 3 ? 'positive' : 'neutral'}
              />
              <InsightItem
                text={`Your interview rate is ${successRate.interviewRate > 5 ? 'above' : 'below'} industry average (5%)`}
                type={successRate.interviewRate > 5 ? 'positive' : 'warning'}
              />
              <InsightItem
                text={`Average response time: ${Math.round(avgResponseTime)} hours`}
                type="neutral"
              />
              <InsightItem
                text={`Most applications to: ${analytics.topCompanies[0]?.company || 'N/A'}`}
                type="neutral"
              />
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              🎯 Recommendations
            </h3>
            <div className="space-y-3">
              {successRate.interviewRate < 5 && (
                <RecommendationItem
                  text="Consider tailoring your resume more closely to job descriptions"
                  icon="📝"
                />
              )}
              {totalApplications < 50 && (
                <RecommendationItem
                  text="Increase application volume - aim for 5-10 per day"
                  icon="📈"
                />
              )}
              {avgResponseTime > 72 && (
                <RecommendationItem
                  text="Follow up with companies after 3-5 days"
                  icon="📧"
                />
              )}
              <RecommendationItem
                text="Network with employees at target companies"
                icon="🤝"
              />
              <RecommendationItem
                text="Set up job alerts for your preferred roles"
                icon="🔔"
              />
            </div>
          </div>
        </div>

        {/* Performance Comparison */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            📊 Performance Comparison
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ComparisonCard
              title="Your Stats"
              metrics={[
                { label: 'Interview Rate', value: `${successRate.interviewRate}%` },
                { label: 'Response Rate', value: `${responseRate}%` },
                { label: 'Offer Rate', value: `${successRate.offerRate}%` }
              ]}
              color="blue"
            />
            <ComparisonCard
              title="Industry Average"
              metrics={[
                { label: 'Interview Rate', value: '5%' },
                { label: 'Response Rate', value: '20%' },
                { label: 'Offer Rate', value: '2%' }
              ]}
              color="gray"
            />
            <ComparisonCard
              title="Top Performers"
              metrics={[
                { label: 'Interview Rate', value: '15%' },
                { label: 'Response Rate', value: '40%' },
                { label: 'Offer Rate', value: '8%' }
              ]}
              color="green"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
const MetricCard = ({ title, value, icon, gradient, subtitle }) => (
  <div className={`bg-gradient-to-br ${gradient} rounded-xl shadow-lg p-6 text-white transform transition-all hover:scale-105`}>
    <div className="flex items-center justify-between mb-2">
      <p className="text-sm font-medium opacity-90">{title}</p>
      <span className="text-3xl">{icon}</span>
    </div>
    <p className="text-4xl font-bold mb-1">{value}</p>
    <p className="text-xs opacity-80">{subtitle}</p>
  </div>
);

// Chart Card Component
const ChartCard = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      <p className="text-sm text-gray-600">{subtitle}</p>
    </div>
    {children}
  </div>
);

// Funnel Step Component
const FunnelStep = ({ label, value, percentage, color }) => (
  <div>
    <div className="flex justify-between items-center mb-2">
      <span className="font-medium text-gray-700">{label}</span>
      <span className="font-bold text-gray-900">{value} ({percentage}%)</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
      <div
        className={`${color} h-6 rounded-full transition-all duration-500 flex items-center justify-center text-white text-xs font-semibold`}
        style={{ width: `${percentage}%` }}
      >
        {percentage > 10 && `${percentage}%`}
      </div>
    </div>
  </div>
);

// Insight Item Component
const InsightItem = ({ text, type }) => {
  const colors = {
    positive: 'bg-green-100 border-green-300 text-green-800',
    warning: 'bg-yellow-100 border-yellow-300 text-yellow-800',
    neutral: 'bg-blue-100 border-blue-300 text-blue-800'
  };

  const icons = {
    positive: '✅',
    warning: '⚠️',
    neutral: '💡'
  };

  return (
    <div className={`p-3 rounded-lg border ${colors[type]}`}>
      <p className="text-sm font-medium flex items-start gap-2">
        <span>{icons[type]}</span>
        <span>{text}</span>
      </p>
    </div>
  );
};

// Recommendation Item Component
const RecommendationItem = ({ text, icon }) => (
  <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-green-200">
    <span className="text-xl">{icon}</span>
    <p className="text-sm text-gray-700 font-medium">{text}</p>
  </div>
);

// Comparison Card Component
const ComparisonCard = ({ title, metrics, color }) => {
  const colors = {
    blue: 'border-blue-200 bg-blue-50',
    gray: 'border-gray-200 bg-gray-50',
    green: 'border-green-200 bg-green-50'
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${colors[color]}`}>
      <h4 className="font-semibold text-gray-800 mb-3">{title}</h4>
      <div className="space-y-2">
        {metrics.map((metric, index) => (
          <div key={index} className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{metric.label}</span>
            <span className="font-bold text-gray-900">{metric.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;