import { runQueryOnBoth, runQueryOnSingle, saveHistory, getStats } from './dbService.js';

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

export async function runSingleTest(dbType, type, input) {
  // Run test on single database
  const stats = await runQueryOnSingle(dbType, type, input);
  // Save to history (optional - could be done client-side)
  await saveHistory(type, { [dbType]: stats }, input);
  return stats;
}

export async function getHistory() {
  return await getStats();
}

export default {
  runBenchmarkTest,
  runSingleTest,
  ageTest,
  rangeTest,
  prefixTest,
  getHistory,
};
