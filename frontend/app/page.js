import React from "react";

export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-4">MongoDB Benchmarking Platform</h1>
      <p className="text-lg text-gray-700 mb-8 max-w-xl text-center">
        Compare sharded vs non-sharded MongoDB performance with enterprise dashboards, charts, and reports.
      </p>
      <div className="flex gap-4">
        <a href="/dashboard" className="px-6 py-3 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition">Go to Dashboard</a>
        <a href="/reports" className="px-6 py-3 bg-gray-200 text-gray-900 rounded shadow hover:bg-gray-300 transition">View Reports</a>
      </div>
    </main>
  );
}
