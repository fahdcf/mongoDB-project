
import { MongoClient } from 'mongodb';
import fs from 'fs/promises';
import path from 'path';

const normalDbUri = process.env.NORMAL_DB_URI || 'mongodb://localhost:27027/usersdb';
const shardedDbUri = process.env.SHARDED_DB_URI || 'mongodb://localhost:27017/usersdb';

const normalClient = new MongoClient(normalDbUri);
const shardedClient = new MongoClient(shardedDbUri);

const HISTORY_FILE = path.resolve(process.cwd(), 'utils', 'testHistory.json');

function extractStats(explain) {
  // Guard against unexpected explain shapes
  const exec = explain?.executionStats || {};
  const qp = explain?.queryPlanner || {};
  return {
    executionTime: exec.executionTimeMillis || 0,
    docsReturned: exec.nReturned || 0,
    docsExamined: exec.totalDocsExamined || 0,
    keysExamined: exec.totalKeysExamined || 0,
    indexUsed: qp.winningPlan?.inputStage?.indexName || null,
    shards: explain?.shards ? Object.keys(explain.shards).length : 1,
    shardFiltering: explain?.shards ? true : false
  };
}

export async function runQueryOnBoth(type, input) {
  try {
    await normalClient.connect();
    await shardedClient.connect();
    const normalDb = normalClient.db();
    const shardedDb = shardedClient.db();

    let query = {};
    if (type === 'range') {
      query.salary = { $gte: input.minSalary, $lte: input.maxSalary };
    } else if (type === 'prefix') {
      query.name = { $regex: `^${input.prefix}` };
    } else if (type === 'age') {
      // ensure age is numeric
      query.age = Number(input.age);
    }

    // Run explain for stats; wrap each call to surface per-db errors
    let normalExplain;
    try {
      normalExplain = await normalDb.collection('users').find(query).explain('executionStats');
    } catch (err) {
      console.error('Normal DB explain error:', err);
      throw new Error(`Normal DB query failed: ${err.message}`);
    }

    let shardedExplain;
    try {
      shardedExplain = await shardedDb.collection('users').find(query).explain('executionStats');
    } catch (err) {
      console.error('Sharded DB explain error:', err);
      throw new Error(`Sharded DB query failed: ${err.message}`);
    }

    const normalStats = extractStats(normalExplain);
    const shardedStats = extractStats(shardedExplain);
    shardedStats.improvement = shardedStats.executionTime > 0 ? (normalStats.executionTime / shardedStats.executionTime).toFixed(2) : null;

    return { normal: normalStats, sharded: shardedStats };
  } catch (err) {
    console.error('runQueryOnBoth failed:', err);
    throw err;
  }
}

export async function saveHistory(type, stats, input) {
  let history = [];
  try {
    const data = await fs.readFile(HISTORY_FILE, 'utf8');
    history = JSON.parse(data);
  } catch {}
  history.push({ type, stats, input, date: new Date().toISOString() });
  await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2));
}

export async function getStats() {
  try {
    const data = await fs.readFile(HISTORY_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}
