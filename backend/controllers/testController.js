import { Router } from 'express';
import { runBenchmarkTest, runSingleTest, rangeTest, prefixTest, ageTest, getHistory } from '../services/testService.js';

const router = Router();

router.post('/run', async (req, res) => {
  try {
    const result = await runBenchmarkTest('custom', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/run error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/range', async (req, res) => {
  try {
    const result = await rangeTest(req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/range error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/prefix', async (req, res) => {
  try {
    const result = await prefixTest(req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/prefix error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/age', async (req, res) => {
  try {
    const { age } = req.body;
    if (typeof age !== 'number' || isNaN(age)) {
      return res.status(400).json({ error: 'Invalid or missing age in request body.' });
    }
    const result = await ageTest({ age });
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/age error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/age/normal', async (req, res) => {
  try {
    const { age } = req.body;
    if (typeof age !== 'number' || isNaN(age)) {
      return res.status(400).json({ error: 'Invalid or missing age in request body.' });
    }
    const result = await runSingleTest('normal', 'age', { age });
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/age/normal error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/age/sharded', async (req, res) => {
  try {
    const { age } = req.body;
    if (typeof age !== 'number' || isNaN(age)) {
      return res.status(400).json({ error: 'Invalid or missing age in request body.' });
    }
    const result = await runSingleTest('sharded', 'age', { age });
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/age/sharded error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/range/normal', async (req, res) => {
  try {
    const result = await runSingleTest('normal', 'range', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/range/normal error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/range/sharded', async (req, res) => {
  try {
    const result = await runSingleTest('sharded', 'range', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/range/sharded error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/prefix/normal', async (req, res) => {
  try {
    const result = await runSingleTest('normal', 'prefix', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/prefix/normal error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/prefix/sharded', async (req, res) => {
  try {
    const result = await runSingleTest('sharded', 'prefix', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/prefix/sharded error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/dynamic/normal', async (req, res) => {
  try {
    const result = await runSingleTest('normal', 'dynamic', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/dynamic/normal error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/dynamic/sharded', async (req, res) => {
  try {
    const result = await runSingleTest('sharded', 'dynamic', req.body);
    res.json(result);
  } catch (err) {
    console.error('POST /api/tests/dynamic/sharded error:', err);
    res.status(500).json({ error: err.message });
  }
});


router.get('/history', async (req, res) => {
  try {
    const history = await getHistory();
    res.json(history);
  } catch (err) {
    console.error('GET /api/tests/history error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
