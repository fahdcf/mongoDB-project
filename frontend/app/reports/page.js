'use client';

import { useEffect, useState } from 'react';

export default function ReportsPage() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTests, setSelectedTests] = useState([]);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, []);

    async function fetchHistory() {
        try {
            const res = await fetch('/api/tests/history');
            const data = await res.json();
            // Ensure data is an array
            setHistory(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch history:', error);
            setHistory([]); // Set to empty array on error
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
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold text-gray-900 mb-2">Reports</h1>
                <p className="text-gray-600">View test history and generate PDF reports</p>
            </div>

            {loading ? (
                <div className="text-center py-12">
                    <p className="text-gray-500">Loading test history...</p>
                </div>
            ) : (
                <>
                    {/* Actions */}
                    <div className="mb-6 flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                            {selectedTests.length > 0 ? (
                                <span>{selectedTests.length} test{selectedTests.length > 1 ? 's' : ''} selected</span>
                            ) : (
                                <span>Select tests to generate a report</span>
                            )}
                        </div>
                        <button
                            onClick={generatePDF}
                            disabled={selectedTests.length === 0 || generating}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                            {generating ? 'Generating PDF...' : 'Generate PDF Report'}
                        </button>
                    </div>

                    {/* Test History Table */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        {history.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-gray-500">No test history available yet.</p>
                                <p className="text-sm text-gray-400 mt-2">Run some tests to see them here.</p>
                            </div>
                        ) : (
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
                                            Improvement
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {history.map((test, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTests.includes(index)}
                                                    onChange={() => toggleTestSelection(index)}
                                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(test.date).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                                                {test.type}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {test.stats?.normal?.executionTime || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {test.stats?.sharded?.executionTime || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                {test.stats?.sharded?.improvement ? (
                                                    <span className="text-green-600 font-medium">
                                                        {test.stats.sharded.improvement}x
                                                    </span>
                                                ) : (
                                                    'N/A'
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
