import React, { useState, useEffect } from 'react';
import { api } from '../api';

const Dashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        loadJobs();
    }, []);

    const loadJobs = async () => {
        try {
            const data = await api.getJobs();
            setJobs(data);
        } catch (error) {
            console.error('Error loading jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (jobId) => {
        if (window.confirm('Are you sure you want to delete this job?')) {
            try {
                await api.deleteJob(jobId);
                setJobs(jobs.filter(j => j.id !== jobId));
            } catch (error) {
                console.error('Error deleting job:', error);
                alert('Failed to delete job');
            }
        }
    };

    const filteredJobs = filter === 'all'
        ? jobs
        : jobs.filter(job => job.status === filter);

    const stats = {
        total: jobs.length,
        applied: jobs.filter(j => j.status === 'applied').length,
        interviewing: jobs.filter(j => j.status === 'interviewing').length,
        offers: jobs.filter(j => j.status === 'accepted').length,
        rejected: jobs.filter(j => j.status === 'rejected').length,
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your applications...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Job Application Tracker
                    </h1>
                    <p className="text-gray-600">
                        Track and manage your job applications in one place
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                    <StatCard
                        title="Total Applications"
                        value={stats.total}
                        icon="📊"
                        gradient="from-blue-500 to-blue-600"
                        onClick={() => setFilter('all')}
                        active={filter === 'all'}
                    />
                    <StatCard
                        title="Applied"
                        value={stats.applied}
                        icon="📤"
                        gradient="from-yellow-500 to-yellow-600"
                        onClick={() => setFilter('applied')}
                        active={filter === 'applied'}
                    />
                    <StatCard
                        title="Interviews"
                        value={stats.interviewing}
                        icon="🎯"
                        gradient="from-green-500 to-green-600"
                        onClick={() => setFilter('interviewing')}
                        active={filter === 'interviewing'}
                    />
                    <StatCard
                        title="Offers"
                        value={stats.offers}
                        icon="🎉"
                        gradient="from-purple-500 to-purple-600"
                        onClick={() => setFilter('accepted')}
                        active={filter === 'accepted'}
                    />
                    <StatCard
                        title="Rejected"
                        value={stats.rejected}
                        icon="❌"
                        gradient="from-red-500 to-red-600"
                        onClick={() => setFilter('rejected')}
                        active={filter === 'rejected'}
                    />
                </div>

                {/* Filter Tabs */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
                    <div className="flex flex-wrap gap-2 p-4">
                        <FilterButton
                            active={filter === 'all'}
                            onClick={() => setFilter('all')}
                        >
                            All ({stats.total})
                        </FilterButton>
                        <FilterButton
                            active={filter === 'applied'}
                            onClick={() => setFilter('applied')}
                        >
                            Applied ({stats.applied})
                        </FilterButton>
                        <FilterButton
                            active={filter === 'interviewing'}
                            onClick={() => setFilter('interviewing')}
                        >
                            Interviews ({stats.interviewing})
                        </FilterButton>
                        <FilterButton
                            active={filter === 'accepted'}
                            onClick={() => setFilter('accepted')}
                        >
                            Offers ({stats.offers})
                        </FilterButton>
                        <FilterButton
                            active={filter === 'rejected'}
                            onClick={() => setFilter('rejected')}
                        >
                            Rejected ({stats.rejected})
                        </FilterButton>
                    </div>
                </div>

                {/* Jobs Table */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                    {filteredJobs.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="text-6xl mb-4">📋</div>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                {filter === 'all' ? 'No jobs yet' : `No ${filter} jobs`}
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Use the Chrome extension to save jobs from LinkedIn!
                            </p>
                            <a
                                href="chrome://extensions"
                                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Open Extensions
                            </a>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Job Title
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Company
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Location
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Applied Date
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredJobs.map((job) => (
                                        <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div>
                                                        <div className="font-semibold text-gray-900">
                                                            {job.title}
                                                        </div>
                                                        {job.salary && (
                                                            <div className="text-sm text-green-600 font-medium">
                                                                {job.salary}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900">
                                                    {job.company}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-600">
                                                    {job.location}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={job.status} />
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {job.applied_at
                                                    ? new Date(job.applied_at).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })
                                                    : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-2">
                                                    {job.job_url && (
                                                        <a
                                                            href={job.job_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                                        >
                                                            View
                                                        </a>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(job.id)}
                                                        className="text-red-600 hover:text-red-800 font-medium text-sm"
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
                    )}
                </div>

                {/* Quick Actions */}
                {
                    filteredJobs.length > 0 && (
                        <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">
                                💡 Quick Tips
                            </h3>
                            <ul className="space-y-2 text-gray-700">
                                <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    <span>Use the Chrome extension to quickly save jobs while browsing LinkedIn</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    <span>Update job statuses to track your application progress</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    <span>Check Analytics page for insights on your job search</span>
                                </li>
                            </ul>
                        </div>
                    )
                }
            </div>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ title, value, icon, gradient, onClick, active }) => {
    return (
        <div
            onClick={onClick}
            className={`
        relative overflow-hidden rounded-xl shadow-lg cursor-pointer
        transform transition-all duration-200 hover:scale-105 hover:shadow-xl
        ${active ? 'ring-4 ring-blue-300' : ''}
      `}
        >
            <div className={`bg-gradient-to-br ${gradient} p-6 text-white`}>
                <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium opacity-90">{title}</p>
                    <span className="text-2xl">{icon}</span>
                </div>
                <p className="text-4xl font-bold">{value}</p>
            </div>
            {active && (
                <div className="absolute top-2 right-2">
                    <div className="bg-white rounded-full p-1">
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            )}
        </div>
    );
};

// Filter Button Component
const FilterButton = ({ active, onClick, children }) => {
    return (
        <button
            onClick={onClick}
            className={`
        px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200
        ${active
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
      `}
        >
            {children}
        </button>
    );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
    const statusConfig = {
        saved: {
            bg: 'bg-gray-100',
            text: 'text-gray-800',
            label: 'Saved',
            icon: '📋'
        },
        applied: {
            bg: 'bg-blue-100',
            text: 'text-blue-800',
            label: 'Applied',
            icon: '📤'
        },
        interviewing: {
            bg: 'bg-green-100',
            text: 'text-green-800',
            label: 'Interview',
            icon: '🎯'
        },
        rejected: {
            bg: 'bg-red-100',
            text: 'text-red-800',
            label: 'Rejected',
            icon: '❌'
        },
        accepted: {
            bg: 'bg-purple-100',
            text: 'text-purple-800',
            label: 'Offer',
            icon: '🎉'
        }
    };

    const config = statusConfig[status] || statusConfig.saved;

    return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
            <span className="mr-1">{config.icon}</span>
            {config.label}
        </span>
    );
};

export default Dashboard;