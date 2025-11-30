import { Router } from 'express';
import { runBenchmarkTest, rangeTest, prefixTest, ageTest, getHistory } from '../services/testService.js';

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
