import React, { useState } from 'react';
import { api } from '../api';

const SalaryNegotiation = () => {
  const [activeTab, setActiveTab] = useState('research'); // research, calculator, scripts
  const [researchForm, setResearchForm] = useState({
    jobTitle: '',
    location: '',
    experience: ''
  });
  const [salaryData, setSalaryData] = useState(null);
  const [offers, setOffers] = useState([
    { company: '', baseSalary: 0, bonus: 0, equity: 0, benefits: 0 },
    { company: '', baseSalary: 0, bonus: 0, equity: 0, benefits: 0 }
  ]);
  const [negotiationForm, setNegotiationForm] = useState({
    currentOffer: '',
    targetSalary: '',
    experience: ''
  });
  const [scripts, setScripts] = useState([]);
  const [loading, setLoading] = useState(false);

  const researchSalary = async () => {
    if (!researchForm.jobTitle || !researchForm.location) {
      alert('Please fill in job title and location');
      return;
    }

    setLoading(true);
    try {
      const data = await api.researchSalary(researchForm);
      setSalaryData(data);
    } catch (error) {
      console.error('Error researching salary:', error);
      alert('Failed to fetch salary data');
    } finally {
      setLoading(false);
    }
  };

  const generateScripts = async () => {
    if (!negotiationForm.currentOffer || !negotiationForm.targetSalary) {
      alert('Please fill in current offer and target salary');
      return;
    }

    setLoading(true);
    try {
      const data = await api.getSalaryScripts(
        negotiationForm.currentOffer,
        negotiationForm.targetSalary,
        negotiationForm.experience
      );
      setScripts(data.scripts || []);
      setActiveTab('scripts');
    } catch (error) {
      console.error('Error generating scripts:', error);
      alert('Failed to generate scripts');
    } finally {
      setLoading(false);
    }
  };

  const updateOffer = (index, field, value) => {
    const newOffers = [...offers];
    newOffers[index][field] = parseFloat(value) || 0;
    setOffers(newOffers);
  };

  const calculateTotal = (offer) => {
    return offer.baseSalary + offer.bonus + offer.equity + offer.benefits;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            💰 Salary Negotiation Helper
          </h1>
          <p className="text-gray-600">
            Research market rates, compare offers, and negotiate confidently
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <TabButton
              active={activeTab === 'research'}
              onClick={() => setActiveTab('research')}
              icon="🔍"
              label="Market Research"
            />
            <TabButton
              active={activeTab === 'calculator'}
              onClick={() => setActiveTab('calculator')}
              icon="🧮"
              label="Offer Calculator"
            />
            <TabButton
              active={activeTab === 'scripts'}
              onClick={() => setActiveTab('scripts')}
              icon="💬"
              label="Negotiation Scripts"
            />
          </div>
        </div>

        {/* Content */}
        {activeTab === 'research' && (
          <ResearchTab
            form={researchForm}
            setForm={setResearchForm}
            salaryData={salaryData}
            loading={loading}
            onResearch={researchSalary}
          />
        )}

        {activeTab === 'calculator' && (
          <CalculatorTab
            offers={offers}
            updateOffer={updateOffer}
            calculateTotal={calculateTotal}
          />
        )}

        {activeTab === 'scripts' && (
          <ScriptsTab
            form={negotiationForm}
            setForm={setNegotiationForm}
            scripts={scripts}
            loading={loading}
            onGenerate={generateScripts}
          />
        )}
      </div>
    </div>
  );
};

// Tab Button Component
const TabButton = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`
      flex-1 px-6 py-4 font-semibold text-sm transition-all
      ${active
        ? 'text-green-600 border-b-2 border-green-600 bg-green-50'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }
    `}
  >
    <span className="mr-2">{icon}</span>
    {label}
  </button>
);

// Research Tab Component
const ResearchTab = ({ form, setForm, salaryData, loading, onResearch }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Input Section */}
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          📊 Salary Research
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Job Title *
            </label>
            <input
              type="text"
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              placeholder="e.g., Senior Software Engineer"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Location *
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., San Francisco, CA"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Years of Experience
            </label>
            <input
              type="number"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="e.g., 5"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
            />
          </div>

          <button
            onClick={onResearch}
            disabled={loading || !form.jobTitle || !form.location}
            className={`
              w-full py-4 rounded-xl font-bold text-lg transition-all
              ${loading || !form.jobTitle || !form.location
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transform hover:-translate-y-1'
              }
            `}
          >
            {loading ? '🔄 Researching...' : '🔍 Research Salary'}
          </button>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
        <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          💡 Research Tips
        </h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Research salaries before receiving an offer</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Consider location and cost of living</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Factor in total compensation, not just base</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Look at multiple data sources</span>
          </li>
        </ul>
      </div>
    </div>

    {/* Results Section */}
    <div className="space-y-6">
      {salaryData ? (
        <>
          {/* Salary Range Visualization */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">
              💵 Salary Range
            </h4>

            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2 font-semibold">
                <span className="text-gray-600">Minimum</span>
                <span className="text-gray-600">Median</span>
                <span className="text-gray-600">Maximum</span>
              </div>
              <div className="relative h-16 bg-gradient-to-r from-red-200 via-yellow-200 via-green-200 to-blue-200 rounded-full overflow-hidden shadow-inner">
                <div className="absolute inset-0 flex items-center justify-between px-4">
                  <span className="text-xs font-bold text-gray-700">${(salaryData.minSalary / 1000).toFixed(0)}K</span>
                  <span className="text-sm font-bold text-gray-800">${(salaryData.percentile50 / 1000).toFixed(0)}K</span>
                  <span className="text-xs font-bold text-gray-700">${(salaryData.maxSalary / 1000).toFixed(0)}K</span>
                </div>
              </div>
            </div>

            {/* Percentile Breakdown */}
            <div className="grid grid-cols-3 gap-3">
              <PercentileCard
                label="25th Percentile"
                value={salaryData.percentile25}
                color="from-orange-400 to-orange-500"
              />
              <PercentileCard
                label="50th Percentile"
                value={salaryData.percentile50}
                color="from-blue-400 to-blue-500"
              />
              <PercentileCard
                label="75th Percentile"
                value={salaryData.percentile75}
                color="from-purple-400 to-purple-500"
              />
            </div>
          </div>

          {/* Market Average */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white shadow-xl">
            <p className="text-sm opacity-90 mb-2">Market Average Salary</p>
            <p className="text-5xl font-bold mb-2">${(salaryData.marketAverage / 1000).toFixed(0)}K</p>
            <p className="text-sm opacity-90">Based on {salaryData.location}</p>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">
              🎯 Recommendations
            </h4>
            <div className="space-y-3">
              {salaryData.recommendations.map((rec, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <span className="text-green-600 font-bold">•</span>
                  <p className="text-sm text-gray-700">{rec}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Data Source */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs text-gray-600">
              <strong>Data Source:</strong> {salaryData.dataSource}
            </p>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 border-2 border-dashed border-gray-300 text-center h-full flex flex-col items-center justify-center">
          <div className="text-6xl mb-4">💰</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Ready to Research
          </h3>
          <p className="text-gray-600 max-w-md">
            Enter job details to get comprehensive salary data and market insights
          </p>
        </div>
      )}
    </div>
  </div>
);

// Percentile Card Component
const PercentileCard = ({ label, value, color }) => (
  <div className={`bg-gradient-to-br ${color} rounded-xl p-4 text-white shadow-lg`}>
    <p className="text-xs opacity-90 mb-1">{label}</p>
    <p className="text-2xl font-bold">${(value / 1000).toFixed(0)}K</p>
  </div>
);

// Calculator Tab Component
const CalculatorTab = ({ offers, updateOffer, calculateTotal }) => (
  <div className="space-y-6">
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h3 className="text-xl font-semibold text-gray-800 mb-6">
        🧮 Offer Comparison Calculator
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {offers.map((offer, idx) => (
          <div key={idx} className="border-2 border-gray-200 rounded-xl p-6 bg-gradient-to-br from-gray-50 to-white">
            <input
              type="text"
              placeholder={`Company ${idx + 1} Name`}
              value={offer.company}
              onChange={(e) => updateOffer(idx, 'company', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg mb-4 font-semibold text-lg focus:border-green-500 focus:outline-none"
            />

            <div className="space-y-3">
              <InputField
                label="💵 Base Salary"
                value={offer.baseSalary}
                onChange={(val) => updateOffer(idx, 'baseSalary', val)}
              />
              <InputField
                label="🎁 Annual Bonus"
                value={offer.bonus}
                onChange={(val) => updateOffer(idx, 'bonus', val)}
              />
              <InputField
                label="📈 Equity (Annual)"
                value={offer.equity}
                onChange={(val) => updateOffer(idx, 'equity', val)}
              />
              <InputField
                label="🏥 Benefits Value"
                value={offer.benefits}
                onChange={(val) => updateOffer(idx, 'benefits', val)}
              />
            </div>

            <div className="mt-6 pt-6 border-t-2 border-gray-300">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-700">Total Compensation:</span>
                <span className="text-3xl font-bold text-green-600">
                  ${calculateTotal(offer).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Chart */}
      {offers[0].company && offers[1].company && (
        <div className="mt-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <h4 className="font-semibold text-gray-800 mb-4">📊 Side-by-Side Comparison</h4>
          <div className="space-y-3">
            <ComparisonBar
              label="Base Salary"
              value1={offers[0].baseSalary}
              value2={offers[1].baseSalary}
              company1={offers[0].company}
              company2={offers[1].company}
            />
            <ComparisonBar
              label="Total Comp"
              value1={calculateTotal(offers[0])}
              value2={calculateTotal(offers[1])}
              company1={offers[0].company}
              company2={offers[1].company}
            />
          </div>
          <div className="mt-4 p-4 bg-white rounded-lg border border-purple-200">
            <p className="text-sm font-semibold text-gray-800">
              💡 {calculateTotal(offers[0]) > calculateTotal(offers[1])
                ? `${offers[0].company || 'Company 1'} offers ${((calculateTotal(offers[0]) - calculateTotal(offers[1])) / 1000).toFixed(1)}K more in total compensation`
                : `${offers[1].company || 'Company 2'} offers ${((calculateTotal(offers[1]) - calculateTotal(offers[0])) / 1000).toFixed(1)}K more in total compensation`
              }
            </p>
          </div>
        </div>
      )}
    </div>

    {/* Additional Factors */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <FactorCard
        icon="🏢"
        title="Work-Life Balance"
        description="Consider PTO, remote work, and flexibility"
      />
      <FactorCard
        icon="🚀"
        title="Growth Potential"
        description="Career advancement and learning opportunities"
      />
      <FactorCard
        icon="🌟"
        title="Company Culture"
        description="Team fit and company values alignment"
      />
    </div>
  </div>
);

// Input Field Component
const InputField = ({ label, value, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative">
      <span className="absolute left-3 top-3 text-gray-500">$</span>
      <input
        type="number"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-8 pr-3 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
        placeholder="0"
      />
    </div>
  </div>
);

// Comparison Bar Component
const ComparisonBar = ({ label, value1, value2, company1, company2 }) => {
  const max = Math.max(value1, value2);
  const percent1 = (value1 / max) * 100;
  const percent2 = (value2 / max) * 100;

  return (
    <div>
      <p className="text-sm font-semibold text-gray-700 mb-2">{label}</p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">{company1 || 'Company 1'}</span>
            <span className="font-bold">${value1.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-blue-500 h-4 rounded-full transition-all duration-500"
              style={{ width: `${percent1}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">{company2 || 'Company 2'}</span>
            <span className="font-bold">${value2.toLocaleString()}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-green-500 h-4 rounded-full transition-all duration-500"
              style={{ width: `${percent2}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Factor Card Component
const FactorCard = ({ icon, title, description }) => (
  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-lg">
    <div className="text-4xl mb-3">{icon}</div>
    <h4 className="font-semibold text-gray-800 mb-2">{title}</h4>
    <p className="text-sm text-gray-600">{description}</p>
  </div>
);

// Scripts Tab Component
const ScriptsTab = ({ form, setForm, scripts, loading, onGenerate }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Input Section */}
    <div className="lg:col-span-1 space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          💬 Script Generator
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Current Offer ($)
            </label>
            <input
              type="number"
              value={form.currentOffer}
              onChange={(e) => setForm({ ...form, currentOffer: e.target.value })}
              placeholder="e.g., 110000"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Target Salary ($)
            </label>
            <input
              type="number"
              value={form.targetSalary}
              onChange={(e) => setForm({ ...form, targetSalary: e.target.value })}
              placeholder="e.g., 135000"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Years of Experience
            </label>
            <input
              type="number"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="e.g., 5"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
            />
          </div>

          <button
            onClick={onGenerate}
            disabled={loading || !form.currentOffer || !form.targetSalary}
            className={`
              w-full py-3 rounded-lg font-bold transition-all
              ${loading || !form.currentOffer || !form.targetSalary
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg'
              }
            `}
          >
            {loading ? '✨ Generating...' : '✨ Generate Scripts'}
          </button>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
        <h4 className="font-semibold text-gray-800 mb-3">🎯 Negotiation Tips</h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex gap-2">
            <span>✓</span>
            <span>Always negotiate - most expect it</span>
          </li>
          <li className="flex gap-2">
            <span>✓</span>
            <span>Have data to back your ask</span>
          </li>
          <li className="flex gap-2">
            <span>✓</span>
            <span>Be confident but flexible</span>
          </li>
          <li className="flex gap-2">
            <span>✓</span>
            <span>Consider total compensation</span>
          </li>
          <li className="flex gap-2">
            <span>✓</span>
            <span>Get everything in writing</span>
          </li>
        </ul>
      </div>
    </div>

    {/* Scripts Section */}
    <div className="lg:col-span-2 space-y-4">
      {scripts.length > 0 ? (
        <>
          <h3 className="text-xl font-semibold text-gray-800">💼 Negotiation Scripts</h3>
          {scripts.map((item, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-purple-600 text-lg">{item.scenario}</h4>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(item.script);
                    alert('Copied to clipboard!');
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-all"
                >
                  📋 Copy
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-gray-800 leading-relaxed">{item.script}</p>
              </div>
            </div>
          ))}
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 border-2 border-dashed border-gray-300 text-center h-full flex flex-col items-center justify-center">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Ready to Generate Scripts
          </h3>
          <p className="text-gray-600 max-w-md">
            Enter your offer details to get personalized negotiation scripts
          </p>
        </div>
      )}
    </div>
  </div>
);

export default SalaryNegotiation;