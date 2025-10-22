import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
    const navigate = useNavigate();
    const [activeFeature, setActiveFeature] = useState('copilot');
    const [stats, setStats] = useState({
        totalApplications: 0,
        activeUsers: 0
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/stats/overview?userId=1');
            const data = await response.json();
            setStats({
                totalApplications: data.totalCount || 0,
                activeUsers: 1250
            });
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    };

    const platforms = [
        { name: 'LinkedIn', icon: '💼' },
        { name: 'Naukri.com', icon: '🇮🇳' },
        { name: 'Workday', icon: '📅' },
        { name: 'Greenhouse', icon: '🌱' },
        { name: 'Lever', icon: '⚙️' },
        { name: '+15 more', icon: '➕' }
    ];

    const features = [
        { id: 'matches', label: 'Job Matches', icon: '🔍' },
        { id: 'copilot', label: 'Copilot Extension', icon: '⚡' },
        { id: 'resume', label: 'AI Resume Builder', icon: '📄' },
        { id: 'tracker', label: 'Job Tracker', icon: '💼' }
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-8">
                            <div className="flex items-center space-x-2">
                                <span className="text-3xl">🚀</span>
                                <span className="text-2xl font-bold text-gray-900">LinkedIn Automator</span>
                            </div>
                            <div className="hidden md:flex space-x-6">
                                <a href="#features" className="text-gray-700 hover:text-gray-900 font-medium">Copilot</a>
                                <a href="#tools" className="text-gray-700 hover:text-gray-900 font-medium">Job Application Tracker</a>
                                <a href="#" className="text-gray-700 hover:text-gray-900 font-medium">Resume Builder</a>
                                <a href="#" className="text-gray-700 hover:text-gray-900 font-medium">Blog</a>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-6 py-2 border-2 border-cyan-500 text-cyan-600 rounded-full font-semibold hover:bg-cyan-50 transition-all"
                        >
                            Dashboard
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center max-w-4xl mx-auto">
                    <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                        Your entire job search.{' '}
                        <span className="relative">
                            Powered by one profile.
                            <svg className="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 400 12">
                                <path d="M0 8 Q100 0 200 8 T400 8" stroke="#06B6D4" strokeWidth="4" fill="none" />
                            </svg>
                        </span>
                    </h1>

                    <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                        Get personalized job recommendations, craft tailored resumes, autofill and track your job applications. We're here for every step of the process.
                    </p>

                    <button
                        onClick={() => window.open('chrome://extensions/', '_blank')}
                        className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-full font-bold text-lg hover:from-cyan-600 hover:to-cyan-700 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                    >
                        Sign Up – It's Free!
                    </button>

                    <div className="flex items-center justify-center gap-2 mt-6">
                        <div className="flex text-yellow-400">
                            {'⭐'.repeat(5)}
                        </div>
                        <span className="text-gray-700 font-medium">
                            Join 1,000,000+ job seekers who use LinkedIn Automator
                        </span>
                    </div>
                </div>
            </div>

            {/* Feature Tabs */}
            <div id="features" className="bg-gray-50 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Tab Navigation */}
                    <div className="flex justify-center gap-4 mb-12 flex-wrap">
                        {features.map((feature) => (
                            <button
                                key={feature.id}
                                onClick={() => setActiveFeature(feature.id)}
                                className={`
                  flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all
                  ${activeFeature === feature.id
                                        ? 'bg-white shadow-lg text-cyan-600 border-2 border-cyan-500'
                                        : 'bg-white text-gray-700 hover:shadow-md'
                                    }
                `}
                            >
                                <span className="text-xl">{feature.icon}</span>
                                <span>{feature.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                        {activeFeature === 'copilot' && <CopilotDemo />}
                        {activeFeature === 'matches' && <JobMatchesDemo />}
                        {activeFeature === 'resume' && <ResumeBuilderDemo />}
                        {activeFeature === 'tracker' && <JobTrackerDemo />}
                    </div>
                </div>
            </div>

            {/* Works On Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <p className="text-center text-gray-600 font-semibold mb-6">Works on</p>
                <div className="flex flex-wrap justify-center gap-4">
                    {platforms.map((platform, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-2 px-6 py-3 bg-white rounded-full shadow-md border border-gray-200 hover:shadow-lg transition-all"
                        >
                            <span className="text-2xl">{platform.icon}</span>
                            <span className="font-semibold text-gray-800">{platform.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* More Tools Section */}
            <div id="tools" className="bg-gradient-to-br from-gray-50 to-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-bold text-gray-900 mb-4">
                            More tools to help you{' '}
                            <span className="relative">
                                stand out from the crowd.
                                <svg className="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 500 12">
                                    <path d="M0 8 Q125 0 250 8 T500 8" stroke="#06B6D4" strokeWidth="4" fill="none" />
                                </svg>
                            </span>
                        </h2>
                        <p className="text-xl text-gray-600 mt-6">
                            Explore all the features we offer to supercharge your job or internship search.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* Resume ATS Score */}
                        <ToolCard
                            icon={<ResumeScoreIcon />}
                            title="Resume ATS Score"
                            description="See what's wrong with your resume and how to fix it"
                            image="resume"
                        />

                        {/* Cover Letter Generator */}
                        <ToolCard
                            icon={<CoverLetterIcon />}
                            title="Cover Letter & Email Generator"
                            description="Craft personalized cover letters and networking emails"
                            image="coverletter"
                        />

                        {/* Career Journal */}
                        <ToolCard
                            icon={<JournalIcon />}
                            title="Career Journal"
                            description="Track all your career achievements and get promoted faster"
                            image="journal"
                        />

                        {/* Networking Copilot */}
                        <ToolCard
                            icon={<NetworkIcon />}
                            title="Networking Copilot"
                            description="We help you find the hiring manager and send a personalized email"
                            image="network"
                        />

                        {/* Job Lists */}
                        <ToolCard
                            icon={<JobListIcon />}
                            title="Job Lists"
                            description="Handpicked collections of the most exciting companies and opportunities"
                            image="joblist"
                        />

                        {/* Analytics Dashboard */}
                        <ToolCard
                            icon={<AnalyticsIcon />}
                            title="Analytics Dashboard"
                            description="Track your application success rate and optimize your strategy"
                            image="analytics"
                        />
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 py-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-5xl font-bold text-white mb-6">
                        Ready to Supercharge Your Job Search?
                    </h2>
                    <p className="text-xl text-cyan-100 mb-8">
                        Join thousands of job seekers landing their dream jobs faster with AI-powered automation.
                    </p>
                    <button
                        onClick={() => window.open('chrome://extensions/', '_blank')}
                        className="px-12 py-5 bg-white text-cyan-600 rounded-full font-bold text-xl hover:bg-gray-100 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all"
                    >
                        🚀 Get Started Free
                    </button>
                    <p className="text-cyan-100 mt-4 text-sm">No credit card required • Free forever</p>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-2xl">🚀</span>
                                <span className="text-xl font-bold">LinkedIn Automator</span>
                            </div>
                            <p className="text-gray-400 text-sm">
                                Automate your job search and land your dream job faster.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-4">Product</h3>
                            <ul className="space-y-2 text-gray-400 text-sm">
                                <li><a href="#" className="hover:text-white">Copilot Extension</a></li>
                                <li><a href="#" className="hover:text-white">Job Tracker</a></li>
                                <li><a href="#" className="hover:text-white">Resume Builder</a></li>
                                <li><a href="#" className="hover:text-white">Analytics</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-4">Resources</h3>
                            <ul className="space-y-2 text-gray-400 text-sm">
                                <li><a href="#" className="hover:text-white">Blog</a></li>
                                <li><a href="#" className="hover:text-white">Help Center</a></li>
                                <li><a href="#" className="hover:text-white">Career Guides</a></li>
                                <li><a href="#" className="hover:text-white">API Docs</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-4">Company</h3>
                            <ul className="space-y-2 text-gray-400 text-sm">
                                <li><a href="#" className="hover:text-white">About Us</a></li>
                                <li><a href="#" className="hover:text-white">Contact</a></li>
                                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
                        <p>© 2025 LinkedIn Automator. Made with ❤️ for job seekers everywhere.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

// Demo Components
const CopilotDemo = () => {
    return (
        <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-4">Autofill Applications Instantly</h3>
                    <p className="text-lg text-gray-600 mb-6">
                        Our Chrome extension detects application forms and fills them automatically with your saved profile. Save hours of repetitive typing!
                    </p>
                    <ul className="space-y-3">
                        <Feature text="Auto-detect application forms" />
                        <Feature text="Fill all fields in seconds" />
                        <Feature text="Works on 15+ job platforms" />
                        <Feature text="Smart field matching" />
                    </ul>
                </div>
                <div className="relative">
                    <ApplicationFormDemo />
                </div>
            </div>
        </div>
    );
};

const JobMatchesDemo = () => {
    return (
        <div className="p-8 md:p-12">
            <div className="text-center max-w-2xl mx-auto">
                <h3 className="text-3xl font-bold text-gray-900 mb-4">Find Your Perfect Match</h3>
                <p className="text-lg text-gray-600">
                    Get personalized job recommendations based on your skills, experience, and preferences.
                </p>
            </div>
        </div>
    );
};

const ResumeBuilderDemo = () => {
    return (
        <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <ResumeScoreCard />
                <div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-4">AI-Powered Resume Optimization</h3>
                    <p className="text-lg text-gray-600 mb-6">
                        Get real-time feedback on your resume and optimize it for ATS systems. See your match score instantly!
                    </p>
                    <ul className="space-y-3">
                        <Feature text="ATS compatibility score" />
                        <Feature text="Keyword optimization" />
                        <Feature text="Tailored for each job" />
                        <Feature text="Professional templates" />
                    </ul>
                </div>
            </div>
        </div>
    );
};

const JobTrackerDemo = () => {
    return (
        <div className="p-8 md:p-12">
            <div className="text-center max-w-2xl mx-auto">
                <h3 className="text-3xl font-bold text-gray-900 mb-4">Track Every Application</h3>
                <p className="text-lg text-gray-600">
                    Never lose track of your applications. See everything in one beautiful dashboard.
                </p>
            </div>
        </div>
    );
};

// Application Form Demo
const ApplicationFormDemo = () => {
    const [progress, setProgress] = useState(0);
    const fields = ['Full Name', 'Email', 'Phone', 'Experience', 'Cover Letter'];

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => (prev >= 100 ? 0 : prev + 20));
        }, 800);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border-2 border-gray-200">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Browser Bar */}
                <div className="bg-gray-200 px-4 py-2 flex items-center gap-2">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    </div>
                </div>

                {/* Form Content */}
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-lg">Netflix - Software Engineer</h4>
                        <div className="px-3 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs font-semibold flex items-center gap-1">
                            <span className="animate-pulse">●</span>
                            Autofilling
                        </div>
                    </div>

                    {fields.map((field, index) => (
                        <div key={index} className="mb-3">
                            <label className="text-sm font-semibold text-gray-700 mb-1 block">{field}</label>
                            <div
                                className={`h-10 rounded-lg transition-all duration-500 ${(index + 1) * 20 <= progress
                                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500'
                                        : 'bg-gray-200'
                                    }`}
                            >
                                {(index + 1) * 20 <= progress && (
                                    <div className="h-full flex items-center justify-end px-3">
                                        <span className="text-white">✓</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Resume Score Card
const ResumeScoreCard = () => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h4 className="font-semibold text-gray-700 mb-1">Resume Score</h4>
                    <p className="text-sm text-blue-600 cursor-pointer">View 12 issues found →</p>
                </div>
                <div className="relative w-20 h-20">
                    <svg className="transform -rotate-90 w-20 h-20">
                        <circle
                            cx="40"
                            cy="40"
                            r="32"
                            stroke="#e5e7eb"
                            strokeWidth="8"
                            fill="none"
                        />
                        <circle
                            cx="40"
                            cy="40"
                            r="32"
                            stroke="#06B6D4"
                            strokeWidth="8"
                            fill="none"
                            strokeDasharray={`${75 * 2} ${100 * 2}`}
                            className="transition-all duration-1000"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-cyan-600">75</span>
                    </div>
                </div>
            </div>

            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-700">Keyword Match</span>
                    <span className="text-sm font-bold text-orange-600">Strong - 4 out of 5</span>
                </div>
            </div>

            <button className="w-full py-3 bg-cyan-500 text-white rounded-lg font-semibold hover:bg-cyan-600 transition-all">
                Tailor Resume
            </button>
        </div>
    );
};

// Tool Card Component
const ToolCard = ({ icon, title, description, image }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2 group">
            <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-6">
                {icon}
            </div>
            <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-cyan-600 transition-colors">
                    {title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{description}</p>
            </div>
        </div>
    );
};

// Feature Component
const Feature = ({ text }) => (
    <div className="flex items-center gap-3">
        <div className="w-6 h-6 bg-cyan-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-cyan-600 text-sm">✓</span>
        </div>
        <span className="text-gray-700">{text}</span>
    </div>
);

// Icon Components
const ResumeScoreIcon = () => (
    <div className="w-full h-full flex items-center justify-center">
        <div className="text-6xl">📊</div>
    </div>
);

const CoverLetterIcon = () => (
    <div className="w-full h-full flex items-center justify-center">
        <div className="text-6xl">✉️</div>
    </div>
);

const JournalIcon = () => (
    <div className="w-full h-full flex items-center justify-center">
        <div className="text-6xl">📖</div>
    </div>
);

const NetworkIcon = () => (
    <div className="w-full h-full flex items-center justify-center">
        <div className="text-6xl">🤝</div>
    </div>
);

const JobListIcon = () => (
    <div className="w-full h-full flex items-center justify-center">
        <div className="text-6xl">📋</div>
    </div>
);

const AnalyticsIcon = () => (
    <div className="w-full h-full flex items-center justify-center">
        <div className="text-6xl">📈</div>
    </div>
);

export default LandingPage;