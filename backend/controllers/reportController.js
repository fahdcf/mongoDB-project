import { Router } from 'express';
import { generatePdfReport } from '../services/reportService.js';

const router = Router();

router.post('/pdf', async (req, res) => {
  try {
    const pdfBuffer = await generatePdfReport(req.body);
    res.set({ 'Content-Type': 'application/pdf' });
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
