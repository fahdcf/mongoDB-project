'use client';

import { useEffect, useState } from 'react';
import DashboardKPI from '../../components/DashboardKPI';
import ChartBar from '../../charts/ChartBar';
import ChartLine from '../../charts/ChartLine';
import ChartPie from '../../charts/ChartPie';
import LocalStorageService from '../../utils/LocalStorageService';

export default function DashboardPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState([
    { label: 'Execution Time (Normal)', value: '-' },
    { label: 'Execution Time (Sharded)', value: '-' },
    { label: 'Performance Gain', value: '-' },
    { label: 'Docs Scanned', value: '-' },
    { label: 'Docs Returned', value: '-' },
    { label: 'Shards Used', value: '-' }
  ]);

  useEffect(() => {
    loadHistoryFromLocalStorage();
  }, []);

  function loadHistoryFromLocalStorage() {
    try {
      // Get history from local storage
      const historyData = LocalStorageService.getTestHistory();
      setHistory(historyData);

      // Calculate KPIs from real data
      if (historyData.length > 0) {
        calculateKPIs(historyData);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  }

  function calculateKPIs(historyData) {
    // Calculate averages from test history
    const totalTests = historyData.length;

    let totalNormalTime = 0;
    let totalShardedTime = 0;
    let totalDocsScanned = 0;
    let totalDocsReturned = 0;
    let totalShards = 0;
    let improvementCount = 0;
    let totalImprovement = 0;

    historyData.forEach(test => {
      if (test.normal?.executionTime) {
        totalNormalTime += test.normal.executionTime;
      }
      if (test.sharded?.executionTime) {
        totalShardedTime += test.sharded.executionTime;
      }
      if (test.normal?.docsExamined) {
        totalDocsScanned += test.normal.docsExamined;
      }
      if (test.normal?.docsReturned) {
        totalDocsReturned += test.normal.docsReturned;
      }
      if (test.sharded?.shards) {
        totalShards += test.sharded.shards;
      }
      if (test.sharded?.improvement) {
        improvementCount++;
        totalImprovement += parseFloat(test.sharded.improvement);
      }
    });

    const avgNormalTime = totalTests > 0 ? (totalNormalTime / totalTests).toFixed(2) : 0;
    const avgShardedTime = totalTests > 0 ? (totalShardedTime / totalTests).toFixed(2) : 0;
    const avgImprovement = improvementCount > 0 ? (totalImprovement / improvementCount).toFixed(2) : 0;
    const avgDocsScanned = totalTests > 0 ? Math.round(totalDocsScanned / totalTests).toLocaleString() : 0;
    const avgDocsReturned = totalTests > 0 ? Math.round(totalDocsReturned / totalTests).toLocaleString() : 0;
    const avgShards = totalTests > 0 ? (totalShards / totalTests).toFixed(1) : 0;

    setKpis([
      { label: 'Avg Execution Time (Normal)', value: `${avgNormalTime}ms` },
      { label: 'Avg Execution Time (Sharded)', value: `${avgShardedTime}ms` },
      { label: 'Avg Performance Gain', value: `${avgImprovement}x` },
      { label: 'Avg Docs Scanned', value: avgDocsScanned },
      { label: 'Avg Docs Returned', value: avgDocsReturned },
      { label: 'Avg Shards Used', value: avgShards }
    ]);
  }

  const lineChartData = history.slice(-5).map((test, index) => ({
    name: `Test ${index + 1}`,
    normal: test.normal?.executionTime || 0,
    sharded: test.sharded?.executionTime || 0,
  }));

  const getTestIcon = (type) => {
    switch (type) {
      case 'age':
        return (
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      case 'prefix':
        return (
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        );
      case 'range':
        return (
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'dynamic':
        return (
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8 w-full max-w-full mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">MongoDB performance benchmarking overview</p>
              </div>
            </div>
            <button
              onClick={loadHistoryFromLocalStorage}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Refresh</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-500 font-medium">Loading dashboard data...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Key Metrics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {kpis.map((kpi) => (
                  <DashboardKPI key={kpi.label} label={kpi.label} value={kpi.value} />
                ))}
              </div>
            </div>

            {/* Charts */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Performance Analysis</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartBar data={(() => {
                  // Calculate total execution times for the chart
                  if (history.length === 0) {
                    return [
                      { name: 'Normal', time: 0 },
                      { name: 'Sharded', time: 0 }
                    ];
                  }

                  let totalNormal = 0;
                  let totalSharded = 0;

                  history.forEach(test => {
                    if (test.normal?.executionTime) {
                      totalNormal += test.normal.executionTime;
                    }
                    if (test.sharded?.executionTime) {
                      totalSharded += test.sharded.executionTime;
                    }
                  });

                  return [
                    { name: 'Normal', time: totalNormal },
                    { name: 'Sharded', time: totalSharded }
                  ];
                })()} />
                <ChartPie />
              </div>
            </div>

            {lineChartData.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Trends</h2>
                <ChartLine data={lineChartData} />
              </div>
            )}

            {/* Recent Tests */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Recent Test History</h2>
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                {history.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No tests run yet</h3>
                    <p className="text-gray-500 text-sm max-w-sm mx-auto">Visit the Tests page to run your first benchmark and start comparing performance.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {history.slice(-5).reverse().map((test, index) => (
                      <div key={test.id || index} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                              {getTestIcon(test.testType)}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 capitalize">{test.testType} Test</div>
                              <div className="text-sm text-gray-500">{new Date(test.timestamp).toLocaleString()}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-sm font-medium text-gray-900">{test.normal?.executionTime || 0}ms</div>
                              <div className="text-xs text-gray-500">Normal</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium text-gray-900">{test.sharded?.executionTime || 0}ms</div>
                              <div className="text-xs text-gray-500">Sharded</div>
                            </div>
                            {test.sharded?.improvement && (
                              <div className="flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-full">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                                <span className="text-xs font-semibold">{test.sharded.improvement}x</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
