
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

function buildDynamicQuery(input) {
  const query = {};

  if (!input.conditions || input.conditions.length === 0) {
    return query;
  }

  const conditions = input.conditions.map(cond => {
    const field = cond.field;
    const value = cond.type === 'number' ? Number(cond.value) : cond.value;

    switch (cond.operator) {
      case 'eq': return { [field]: { $eq: value } };
      case 'ne': return { [field]: { $ne: value } };
      case 'gt': return { [field]: { $gt: value } };
      case 'gte': return { [field]: { $gte: value } };
      case 'lt': return { [field]: { $lt: value } };
      case 'lte': return { [field]: { $lte: value } };
      case 'contains': return { [field]: { $regex: value, $options: 'i' } };
      case 'startsWith': return { [field]: { $regex: `^${value}`, $options: 'i' } };
      case 'endsWith': return { [field]: { $regex: `${value}$`, $options: 'i' } };
      default: return {};
    }
  });

  if (input.logic === 'OR') {
    return { $or: conditions };
  } else {
    // Default to AND
    return { $and: conditions };
  }
}

export async function runQueryOnSingle(dbType, type, input) {
  try {
    const client = dbType === 'normal' ? normalClient : shardedClient;
    await client.connect();
    const db = client.db();

    let query = {};
    if (type === 'range') {
      query.salary = { $gte: input.minSalary, $lte: input.maxSalary };
    } else if (type === 'prefix') {
      query.name = { $regex: `^${input.prefix}` };
    } else if (type === 'age') {
      query.age = Number(input.age);
    } else if (type === 'dynamic') {
      query = buildDynamicQuery(input);
    }

    const startTime = Date.now();
    let explain;
    try {
      explain = await db.collection('users').find(query).explain('executionStats');
    } catch (err) {
      console.error(`${dbType} DB explain error:`, err);
      throw new Error(`${dbType} DB query failed: ${err.message}`);
    }
    const endTime = Date.now();

    const stats = extractStats(explain);
    stats.responseTime = endTime - startTime;
    stats.timestamp = new Date().toISOString();
    stats.dbType = dbType;

    return stats;
  } catch (err) {
    console.error(`runQueryOnSingle (${dbType}) failed:`, err);
    throw err;
  }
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
    } else if (type === 'dynamic') {
      query = buildDynamicQuery(input);
    }

    // Run explain for stats; wrap each call to surface per-db errors
    let normalExplain;
    const normalStartTime = Date.now();
    try {
      normalExplain = await normalDb.collection('users').find(query).explain('executionStats');
    } catch (err) {
      console.error('Normal DB explain error:', err);
      throw new Error(`Normal DB query failed: ${err.message}`);
    }
    const normalEndTime = Date.now();

    let shardedExplain;
    const shardedStartTime = Date.now();
    try {
      shardedExplain = await shardedDb.collection('users').find(query).explain('executionStats');
    } catch (err) {
      console.error('Sharded DB explain error:', err);
      throw new Error(`Sharded DB query failed: ${err.message}`);
    }
    const shardedEndTime = Date.now();

    const normalStats = extractStats(normalExplain);
    normalStats.responseTime = normalEndTime - normalStartTime;
    normalStats.timestamp = new Date(normalEndTime).toISOString();
    normalStats.dbType = 'normal';

    const shardedStats = extractStats(shardedExplain);
    shardedStats.responseTime = shardedEndTime - shardedStartTime;
    shardedStats.timestamp = new Date(shardedEndTime).toISOString();
    shardedStats.dbType = 'sharded';
    shardedStats.improvement = shardedStats.executionTime > 0 ? (normalStats.executionTime / shardedStats.executionTime).toFixed(2) : null;

    const timeDifference = normalStats.responseTime - shardedStats.responseTime;

    return {
      normal: normalStats,
      sharded: shardedStats,
      timeDifference
    };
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
  } catch { }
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
