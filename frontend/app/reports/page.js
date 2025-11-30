'use client';

import { useEffect, useState } from 'react';
import LocalStorageService from '../../utils/LocalStorageService';

export default function ReportsPage() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTests, setSelectedTests] = useState([]);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        loadHistoryFromLocalStorage();
    }, []);

    function loadHistoryFromLocalStorage() {
        try {
            setLoading(true);
            const historyData = LocalStorageService.getTestHistory();
            setHistory(historyData);
        } catch (error) {
            console.error('Failed to load history:', error);
            setHistory([]);
        } finally {
            setLoading(false);
        }
    }

    function toggleTestSelection(index) {
        if (selectedTests.includes(index)) {
            setSelectedTests(selectedTests.filter(i => i !== index));
        } else {
            setSelectedTests([...selectedTests, index]);
        }
    }

    function clearHistory() {
        if (confirm('Are you sure you want to clear all test history? This cannot be undone.')) {
            LocalStorageService.clearHistory();
            setHistory([]);
            setSelectedTests([]);
        }
    }

    async function generatePDF() {
        if (selectedTests.length === 0) {
            alert('Please select at least one test to generate a report');
            return;
        }

        setGenerating(true);
        try {
            const testsToInclude = selectedTests.map(index => history[index]);

            const res = await fetch('/api/tests/report/pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tests: testsToInclude })
            });

            if (!res.ok) {
                throw new Error('PDF generation failed');
            }

            // Download the PDF
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `benchmark-report-${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('PDF generation error:', error);
            alert('Failed to generate PDF report');
        } finally {
            setGenerating(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="p-8 w-full max-w-full mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
                                <p className="text-gray-600 mt-1">View test history and generate PDF reports</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={loadHistoryFromLocalStorage}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                <span className="text-sm font-medium text-gray-700">Refresh</span>
                            </button>
                            {history.length > 0 && (
                                <button
                                    onClick={clearHistory}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span className="text-sm font-medium">Clear History</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading test history...</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Actions */}
                        <div className="mb-6 flex justify-between items-center bg-white rounded-lg border border-gray-200 px-6 py-4">
                            <div className="text-sm text-gray-600">
                                {selectedTests.length > 0 ? (
                                    <span className="font-medium">{selectedTests.length} test{selectedTests.length > 1 ? 's' : ''} selected</span>
                                ) : (
                                    <span>Select tests to generate a report</span>
                                )}
                                {history.length > 0 && (
                                    <span className="ml-4 text-gray-400">• Total: {history.length} test{history.length > 1 ? 's' : ''}</span>
                                )}
                            </div>
                            <button
                                onClick={generatePDF}
                                disabled={selectedTests.length === 0 || generating}
                                className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                {generating ? 'Generating PDF...' : 'Generate PDF Report'}
                            </button>
                        </div>

                        {/* Test History Table */}
                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                            {history.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No test history available yet</h3>
                                    <p className="text-gray-500 text-sm max-w-sm mx-auto">Run some tests to see them here and generate PDF reports.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 border-b border-gray-200">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Select
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Date
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Test Type
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Normal (ms)
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Sharded (ms)
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Time Diff
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Improvement
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {history.map((test, index) => (
                                                <tr key={test.id || index} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTests.includes(index)}
                                                            onChange={() => toggleTestSelection(index)}
                                                            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {new Date(test.timestamp).toLocaleString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                                                            {test.testType}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {test.normal?.executionTime || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {test.sharded?.executionTime || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        {test.timeDifference !== undefined ? (
                                                            <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold ${test.timeDifference > 0
                                                                ? 'bg-green-50 text-green-700'
                                                                : test.timeDifference < 0
                                                                    ? 'bg-orange-50 text-orange-700'
                                                                    : 'bg-gray-50 text-gray-700'
                                                                }`}>
                                                                {test.timeDifference > 0 ? '+' : ''}{test.timeDifference}ms
                                                            </span>
                                                        ) : (
                                                            'N/A'
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        {test.sharded?.improvement ? (
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-full font-semibold">
                                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                                                </svg>
                                                                {test.sharded.improvement}x
                                                            </span>
                                                        ) : (
                                                            'N/A'
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
