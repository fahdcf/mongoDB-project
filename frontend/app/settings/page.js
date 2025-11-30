'use client';

import { useState } from 'react';

export default function SettingsPage() {
    const [normalDbUri] = useState('mongodb://localhost:27027/usersdb');
    const [shardedDbUri] = useState('mongodb://mongodbproject-mongos-1:27017/usersdb');
    const [testingConnection, setTestingConnection] = useState(null);

    async function testConnection(type) {
        setTestingConnection(type);
        // Simulate connection test
        setTimeout(() => {
            setTestingConnection(null);
            alert(`${type} database connection test completed`);
        }, 1500);
    }

    return (
        <div className="p-8 w-full max-w-full mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold text-gray-900 mb-2">Settings</h1>
                <p className="text-gray-600">Database configuration and system settings</p>
            </div>

            {/* Database Configuration */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Database Connections</h2>

                {/* Normal Database */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Normal MongoDB (Single Instance)
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={normalDbUri}
                            readOnly
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                        />
                        <button
                            onClick={() => testConnection('Normal')}
                            disabled={testingConnection === 'Normal'}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                        >
                            {testingConnection === 'Normal' ? 'Testing...' : 'Test'}
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Single MongoDB instance for baseline performance</p>
                </div>

                {/* Sharded Database */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sharded MongoDB (Cluster)
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={shardedDbUri}
                            readOnly
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                        />
                        <button
                            onClick={() => testConnection('Sharded')}
                            disabled={testingConnection === 'Sharded'}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                        >
                            {testingConnection === 'Sharded' ? 'Testing...' : 'Test'}
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Sharded cluster via mongos router</p>
                </div>
            </div>

            {/* System Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">System Information</h2>

                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Backend API</span>
                        <span className="text-sm font-medium text-gray-900">http://localhost:4000</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Frontend</span>
                        <span className="text-sm font-medium text-gray-900">Next.js 14 (App Router)</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">MongoDB Version</span>
                        <span className="text-sm font-medium text-gray-900">6.0</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Shards</span>
                        <span className="text-sm font-medium text-gray-900">3 (shard1, shard2, shard3)</span>
                    </div>

                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-gray-600">Config Servers</span>
                        <span className="text-sm font-medium text-gray-900">3 (cfg1, cfg2, cfg3)</span>
                    </div>
                </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">About</h2>
                <p className="text-sm text-gray-600 mb-3">
                    MongoDB Performance Benchmarking Platform allows you to compare the performance of
                    sharded and non-sharded MongoDB deployments through comprehensive testing and analysis.
                </p>
                <div className="flex gap-4 text-xs text-gray-500">
                    <span>Version 1.0.0</span>
                    <span>•</span>
                    <span>MIT License</span>
                </div>
            </div>
        </div>
    );
}
