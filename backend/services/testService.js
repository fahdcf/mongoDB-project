import { runQueryOnBoth, saveHistory, getStats } from './dbService.js';

export async function runBenchmarkTest(type, input) {
  // Run the test on both databases
  const stats = await runQueryOnBoth(type, input);
  // Save to history
  await saveHistory(type, stats, input);
  // Return stats
  return stats;
}

export async function ageTest(input) {
  return await runBenchmarkTest('age', input);
}

export async function rangeTest(input) {
  return await runBenchmarkTest('range', input);
}

export async function prefixTest(input) {
  return await runBenchmarkTest('prefix', input);
}

export async function getHistory() {
  return await getStats();
}

export default {
  runBenchmarkTest,
  ageTest,
  rangeTest,
  prefixTest,
  getHistory,
};
