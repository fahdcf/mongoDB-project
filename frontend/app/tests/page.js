'use client';

import { useState } from 'react';
import TestResultCard from '../../components/TestResultCard';

export default function TestRunnerPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [testType, setTestType] = useState('age');

  const [ageInput, setAgeInput] = useState(30);
  const [prefixInput, setPrefixInput] = useState('Mo');
  const [minSalary, setMinSalary] = useState(50000);
  const [maxSalary, setMaxSalary] = useState(100000);

  async function runTest() {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      let body = {};
      if (testType === 'age') {
        body = { age: parseInt(ageInput) };
      } else if (testType === 'prefix') {
        body = { prefix: prefixInput };
      } else if (testType === 'range') {
        body = { minSalary: parseInt(minSalary), maxSalary: parseInt(maxSalary) };
      }

      const res = await fetch(`/api/tests/${testType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        throw new Error('Test failed');
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to run test');
    } finally {
      setLoading(false);
    }
  }

  const testTypes = [
    { id: 'age', name: 'Age Filter', icon: '👤', description: 'Filter users by age' },
    { id: 'prefix', name: 'Prefix Search', icon: '🔍', description: 'Search by name prefix' },
    { id: 'range', name: 'Range Query', icon: '💰', description: 'Filter by salary range' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Benchmark Test Runner</h1>
              <p className="text-gray-600 mt-1">Run performance tests on both normal and sharded MongoDB databases</p>
            </div>
          </div>
        </div>

        {/* Test Configuration */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">Test Configuration</h2>
            <p className="text-sm text-gray-500 mt-1">Select a test type and configure parameters</p>
          </div>

          <div className="p-6 space-y-6">
            {/* Test Type Selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Test Type</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {testTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setTestType(type.id)}
                    className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${testType === type.id
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                      }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{type.icon}</span>
                      <div className="flex-1">
                        <div className={`font-semibold ${testType === type.id ? 'text-blue-900' : 'text-gray-900'}`}>
                          {type.name}
                        </div>
                        <div className={`text-sm mt-1 ${testType === type.id ? 'text-blue-600' : 'text-gray-500'}`}>
                          {type.description}
                        </div>
                      </div>
                      {testType === type.id && (
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Test Parameters */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Parameters</label>
              {testType === 'age' && (
                <div className="max-w-md">
                  <label className="block text-sm font-medium text-gray-600 mb-2">Age</label>
                  <input
                    type="number"
                    value={ageInput}
                    onChange={(e) => setAgeInput(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter age"
                  />
                </div>
              )}

              {testType === 'prefix' && (
                <div className="max-w-md">
                  <label className="block text-sm font-medium text-gray-600 mb-2">Name Prefix</label>
                  <input
                    type="text"
                    value={prefixInput}
                    onChange={(e) => setPrefixInput(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter name prefix (e.g., Mo)"
                  />
                </div>
              )}

              {testType === 'range' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Min Salary</label>
                    <input
                      type="number"
                      value={minSalary}
                      onChange={(e) => setMinSalary(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Minimum salary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">Max Salary</label>
                    <input
                      type="number"
                      value={maxSalary}
                      onChange={(e) => setMaxSalary(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Maximum salary"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Run Button */}
            <div className="pt-4">
              <button
                onClick={runTest}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Running Test...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Run Benchmark Test</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8 flex items-start gap-3">
            <svg className="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold text-red-900">Error</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Test Results</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TestResultCard title="Normal Database" data={result.normal} type="normal" />
              <TestResultCard title="Sharded Database" data={result.sharded} type="sharded" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
