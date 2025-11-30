// Local Storage Service for MongoDB Benchmark Test History

const STORAGE_KEY = 'mongodb-benchmark-history';
const MAX_HISTORY_ITEMS = 50;

export const LocalStorageService = {
    /**
     * Save a test result to local storage
     * @param {Object} testData - Test data including type, parameters, and results
     */
    saveTestResult(testData) {
        try {
            const history = this.getTestHistory();

            // Add new test with unique ID and timestamp
            const newTest = {
                id: `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                timestamp: new Date().toISOString(),
                ...testData
            };

            // Add to beginning of array
            history.unshift(newTest);

            // Limit history size
            const trimmedHistory = history.slice(0, MAX_HISTORY_ITEMS);

            localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedHistory));

            return newTest;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            // Handle quota exceeded or other errors
            if (error.name === 'QuotaExceededError') {
                // Try clearing old entries and retry
                this.clearOldEntries(10);
                try {
                    const history = this.getTestHistory();
                    history.unshift(testData);
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY_ITEMS)));
                } catch (retryError) {
                    console.error('Failed to save after clearing old entries:', retryError);
                }
            }
            return null;
        }
    },

    /**
     * Get all test history from local storage
     * @returns {Array} Array of test results
     */
    getTestHistory() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return [];
        }
    },

    /**
     * Clear all test history
     */
    clearHistory() {
        try {
            localStorage.removeItem(STORAGE_KEY);
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    },

    /**
     * Clear oldest N entries
     * @param {number} count - Number of entries to remove
     */
    clearOldEntries(count = 10) {
        try {
            const history = this.getTestHistory();
            const trimmed = history.slice(0, -count);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
            return true;
        } catch (error) {
            console.error('Error clearing old entries:', error);
            return false;
        }
    },

    /**
     * Get summary statistics from history
     * @returns {Object} Statistics object
     */
    getHistoryStats() {
        try {
            const history = this.getTestHistory();

            if (history.length === 0) {
                return {
                    totalTests: 0,
                    avgNormalTime: 0,
                    avgShardedTime: 0,
                    avgTimeDifference: 0
                };
            }

            const stats = history.reduce((acc, test) => {
                if (test.normal?.executionTime) {
                    acc.normalTimes.push(test.normal.executionTime);
                }
                if (test.sharded?.executionTime) {
                    acc.shardedTimes.push(test.sharded.executionTime);
                }
                if (test.timeDifference !== undefined) {
                    acc.timeDifferences.push(test.timeDifference);
                }
                return acc;
            }, { normalTimes: [], shardedTimes: [], timeDifferences: [] });

            const avg = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

            return {
                totalTests: history.length,
                avgNormalTime: avg(stats.normalTimes).toFixed(2),
                avgShardedTime: avg(stats.shardedTimes).toFixed(2),
                avgTimeDifference: avg(stats.timeDifferences).toFixed(2),
                lastTestDate: history[0]?.timestamp
            };
        } catch (error) {
            console.error('Error calculating stats:', error);
            return {
                totalTests: 0,
                avgNormalTime: 0,
                avgShardedTime: 0,
                avgTimeDifference: 0
            };
        }
    },

    /**
     * Get tests filtered by type
     * @param {string} testType - Type of test (age, prefix, range)
     * @returns {Array} Filtered test results
     */
    getTestsByType(testType) {
        try {
            const history = this.getTestHistory();
            return history.filter(test => test.testType === testType);
        } catch (error) {
            console.error('Error filtering tests:', error);
            return [];
        }
    }
};

export default LocalStorageService;
