// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const API_ENDPOINTS = {
  tests: {
    run: '/api/tests/run',
    range: '/api/tests/range',
    prefix: '/api/tests/prefix',
    age: '/api/tests/age',
    history: '/api/tests/history',
  },
  reports: {
    pdf: '/api/tests/report/pdf',
  },
};

// Helper function to make API calls
export async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }

  return response.json();
}
