'use client';

import { useState } from 'react';
import TestResultCard from '../../components/TestResultCard';
import LocalStorageService from '../../utils/LocalStorageService';

export default function TestRunnerPage() {
  const [normalResult, setNormalResult] = useState(null);
  const [shardedResult, setShardedResult] = useState(null);
  const [normalLoading, setNormalLoading] = useState(false);
  const [shardedLoading, setShardedLoading] = useState(false);
  const [error, setError] = useState('');
  const [testType, setTestType] = useState('age');
  const [timeDifference, setTimeDifference] = useState(null);

  // Standard Test Inputs
  const [ageInput, setAgeInput] = useState(30);
  const [prefixInput, setPrefixInput] = useState('Mo');
  const [minSalary, setMinSalary] = useState(50000);
  const [maxSalary, setMaxSalary] = useState(100000);

  // Dynamic Query Inputs
  const [conditions, setConditions] = useState([
    { id: 1, field: 'age', operator: 'gt', value: '25', type: 'number' }
  ]);
  const [queryLogic, setQueryLogic] = useState('AND');

  const availableFields = [
    { value: 'age', label: 'Age', type: 'number' },
    { value: 'salary', label: 'Salary', type: 'number' },
    { value: 'name', label: 'Name', type: 'text' },
    { value: 'email', label: 'Email', type: 'text' },
    { value: 'role', label: 'Role', type: 'text' },
    { value: 'active', label: 'Is Active', type: 'boolean' },
    { value: 'createdAt', label: 'Created At', type: 'date' }
  ];

  const operators = [
    { value: 'eq', label: 'Equals (=)' },
    { value: 'ne', label: 'Not Equals (!=)' },
    { value: 'gt', label: 'Greater Than (>)' },
    { value: 'gte', label: 'Greater/Equal (>=)' },
    { value: 'lt', label: 'Less Than (<)' },
    { value: 'lte', label: 'Less/Equal (<=)' },
    { value: 'contains', label: 'Contains' },
    { value: 'startsWith', label: 'Starts With' },
    { value: 'endsWith', label: 'Ends With' }
  ];

  function addCondition() {
    const newId = conditions.length > 0 ? Math.max(...conditions.map(c => c.id)) + 1 : 1;
    setConditions([...conditions, { id: newId, field: 'name', operator: 'contains', value: '', type: 'text' }]);
  }

  function removeCondition(id) {
    if (conditions.length > 1) {
      setConditions(conditions.filter(c => c.id !== id));
    }
  }

  function updateCondition(id, key, value) {
    setConditions(conditions.map(c => {
      if (c.id === id) {
        const updated = { ...c, [key]: value };
        // Update type if field changes
        if (key === 'field') {
          const fieldDef = availableFields.find(f => f.value === value);
          if (fieldDef) updated.type = fieldDef.type;
        }
        return updated;
      }
      return c;
    }));
  }

  async function runTest() {
    // Reset states
    setError('');
    setNormalResult(null);
    setShardedResult(null);
    setTimeDifference(null);
    setNormalLoading(true);
    setShardedLoading(true);

    try {
      let body = {};
      if (testType === 'age') {
        body = { age: parseInt(ageInput) };
      } else if (testType === 'prefix') {
        body = { prefix: prefixInput };
      } else if (testType === 'range') {
        body = { minSalary: parseInt(minSalary), maxSalary: parseInt(maxSalary) };
      } else if (testType === 'dynamic') {
        body = { conditions, logic: queryLogic };
      }

      // Run both database tests independently in parallel
      const normalStartTime = Date.now();
      const shardedStartTime = Date.now();

      const normalPromise = fetch(`/api/tests/${testType}/normal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(async res => {
        const normalEndTime = Date.now();
        const normalResponseTime = normalEndTime - normalStartTime;

        if (!res.ok) {
          throw new Error('Normal database test failed');
        }

        const data = await res.json();
        data.responseTime = normalResponseTime;

        // Update UI immediately
        setNormalResult(data);
        setNormalLoading(false);

        return { type: 'normal', data, responseTime: normalResponseTime };
      }).catch(err => {
        setNormalLoading(false);
        throw err;
      });

      const shardedPromise = fetch(`/api/tests/${testType}/sharded`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(async res => {
        const shardedEndTime = Date.now();
        const shardedResponseTime = shardedEndTime - shardedStartTime;

        if (!res.ok) {
          throw new Error('Sharded database test failed');
        }

        const data = await res.json();
        data.responseTime = shardedResponseTime;

        // Update UI immediately
        setShardedResult(data);
        setShardedLoading(false);

        return { type: 'sharded', data, responseTime: shardedResponseTime };
      }).catch(err => {
        setShardedLoading(false);
        throw err;
      });

      // Wait for both to complete to calculate time difference and save to local storage
      const results = await Promise.all([normalPromise, shardedPromise]);

      const normalRes = results.find(r => r.type === 'normal');
      const shardedRes = results.find(r => r.type === 'sharded');

      if (normalRes && shardedRes) {
        const diff = normalRes.responseTime - shardedRes.responseTime;
        setTimeDifference(diff);

        // Save to local storage
        LocalStorageService.saveTestResult({
          testType,
          parameters: body,
          normal: normalRes.data,
          sharded: shardedRes.data,
          normalResponseTime: normalRes.responseTime,
          shardedResponseTime: shardedRes.responseTime,
          timeDifference: diff
        });
      }

    } catch (err) {
      setError(err.message || 'Failed to run test');
      setNormalLoading(false);
      setShardedLoading(false);
    }
  }

  const testTypes = [
    {
      id: 'age',
      name: 'Age Filter',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      description: 'Filter users by age'
    },
    {
      id: 'prefix',
      name: 'Prefix Search',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      description: 'Search by name prefix'
    },
    {
      id: 'range',
      name: 'Range Query',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Filter by salary range'
    },
    {
      id: 'dynamic',
      name: 'Dynamic Query',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      description: 'Build custom complex queries'
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8 w-full max-w-full mx-auto">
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                      <div className={`p-2 rounded-lg ${testType === type.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-500'} transition-colors`}>
                        {type.icon}
                      </div>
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

              {testType === 'dynamic' && (
                <div className="space-y-4">
                  {/* Logic Toggle */}
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-sm font-medium text-gray-700">Match Logic:</span>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => setQueryLogic('AND')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${queryLogic === 'AND' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        Match ALL (AND)
                      </button>
                      <button
                        onClick={() => setQueryLogic('OR')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${queryLogic === 'OR' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        Match ANY (OR)
                      </button>
                    </div>
                  </div>

                  {/* Conditions List */}
                  <div className="space-y-3">
                    {conditions.map((condition, index) => (
                      <div key={condition.id} className="flex flex-wrap items-end gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200 group">
                        <div className="flex-1 min-w-[150px]">
                          <label className="block text-xs font-medium text-gray-500 mb-1">Field</label>
                          <div className="relative">
                            <input
                              list={`fields-${condition.id}`}
                              type="text"
                              value={condition.field}
                              onChange={(e) => updateCondition(condition.id, 'field', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Select or type field"
                            />
                            <datalist id={`fields-${condition.id}`}>
                              {availableFields.map(f => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                              ))}
                            </datalist>
                          </div>
                        </div>

                        <div className="w-[180px]">
                          <label className="block text-xs font-medium text-gray-500 mb-1">Operator</label>
                          <select
                            value={condition.operator}
                            onChange={(e) => updateCondition(condition.id, 'operator', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          >
                            {operators.map(op => (
                              <option key={op.value} value={op.value}>{op.label}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex-1 min-w-[150px]">
                          <label className="block text-xs font-medium text-gray-500 mb-1">Value</label>
                          <input
                            type={condition.type === 'number' ? 'number' : 'text'}
                            value={condition.value}
                            onChange={(e) => updateCondition(condition.id, 'value', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Value"
                          />
                        </div>

                        <button
                          onClick={() => removeCondition(condition.id)}
                          disabled={conditions.length === 1}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Remove condition"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={addCondition}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Condition
                  </button>
                </div>
              )}
            </div>

            {/* Run Button */}
            <div className="pt-4">
              <button
                onClick={runTest}
                disabled={normalLoading || shardedLoading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {(normalLoading || shardedLoading) ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Running Tests...</span>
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

        {/* Results - Show loading or data for each database independently */}
        {(normalLoading || shardedLoading || normalResult || shardedResult) && (
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Test Results</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TestResultCard
                title="Normal Database"
                data={normalResult}
                type="normal"
                loading={normalLoading}
                timeDifference={timeDifference}
              />
              <TestResultCard
                title="Sharded Database"
                data={shardedResult}
                type="sharded"
                loading={shardedLoading}
                timeDifference={timeDifference}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
