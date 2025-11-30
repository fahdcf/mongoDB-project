'use client';

import { useState } from 'react';

export default function TestResultCard({ title, data, type = 'normal', loading = false, timeDifference = null }) {
    const [showDetails, setShowDetails] = useState(false);

    const isSharded = type === 'sharded';
    const improvement = data?.improvement;

    // Show loading state
    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSharded ? 'bg-blue-100' : 'bg-gray-100'}`}>
                            <svg className={`w-5 h-5 ${isSharded ? 'text-blue-600' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    </div>
                </div>
                <div className="p-6">
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-600 font-medium">Waiting for response...</p>
                        <p className="text-sm text-gray-400 mt-1">Running query on {isSharded ? 'sharded' : 'normal'} database</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!data) return null;

    // Calculate time difference badge
    let timeDiffBadge = null;
    if (timeDifference !== null && timeDifference !== undefined) {
        const absDiff = Math.abs(timeDifference);
        const isFaster = (isSharded && timeDifference > 0) || (!isSharded && timeDifference < 0);
        const isSlower = !isFaster;

        if (absDiff > 0) {
            timeDiffBadge = (
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${isFaster ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
                    }`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isFaster ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                        )}
                    </svg>
                    <span>{isFaster ? 'Faster' : 'Slower'} by {absDiff}ms</span>
                </div>
            );
        }
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSharded ? 'bg-blue-100' : 'bg-gray-100'
                            }`}>
                            <svg className={`w-5 h-5 ${isSharded ? 'text-blue-600' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                        {timeDiffBadge}
                        {improvement && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                                <span className="text-sm font-semibold">{improvement}x faster</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                    {/* Execution Time - Highlighted */}
                    <div className="col-span-2 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">Execution Time</div>
                                <div className="text-3xl font-bold text-blue-900">{data.executionTime}<span className="text-lg text-blue-600 ml-1">ms</span></div>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Other Metrics */}
                    <MetricItem
                        label="Docs Examined"
                        value={data.docsExamined?.toLocaleString() || 'N/A'}
                    />
                    <MetricItem
                        label="Docs Returned"
                        value={data.docsReturned?.toLocaleString() || 'N/A'}
                    />
                    <MetricItem
                        label="Keys Examined"
                        value={data.keysExamined?.toLocaleString() || 'N/A'}
                    />
                    {data.indexUsed && (
                        <MetricItem
                            label="Index Used"
                            value={data.indexUsed}
                            badge
                        />
                    )}
                    {isSharded && (
                        <>
                            <MetricItem
                                label="Shards Hit"
                                value={data.shards || 'N/A'}
                            />
                            <MetricItem
                                label="Shard Filtering"
                                value={data.shardFiltering ? 'Yes' : 'No'}
                                badge
                                badgeColor={data.shardFiltering ? 'green' : 'gray'}
                            />
                        </>
                    )}
                </div>

                {/* Details Toggle */}
                <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <svg className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    <span>{showDetails ? 'Hide' : 'Show'} Full Details</span>
                </button>

                {/* Collapsible Details */}
                {showDetails && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <pre className="text-xs text-gray-700 overflow-auto max-h-64 font-mono">
                            {JSON.stringify(data, null, 2)}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}

function MetricItem({ label, value, badge, badgeColor = 'blue' }) {
    const badgeColors = {
        blue: 'bg-blue-50 text-blue-700 border-blue-200',
        green: 'bg-green-50 text-green-700 border-green-200',
        gray: 'bg-gray-50 text-gray-700 border-gray-200',
    };

    return (
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="text-xs font-medium text-gray-500 mb-1.5">{label}</div>
            {badge ? (
                <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold border ${badgeColors[badgeColor]}`}>
                    {value}
                </span>
            ) : (
                <div className="text-base font-semibold text-gray-900">{value}</div>
            )}
        </div>
    );
}
