# MongoDB Performance Benchmarking Platform Backend

This backend provides API endpoints to run performance tests on normal and sharded MongoDB databases, generate PDF reports, and serve data for the frontend dashboard.

## Features
- Run identical queries on normal and sharded MongoDB
- Measure execution time, docs scanned, docs returned, indexes used, shards hit, shard filtering
- Unified comparison JSON response
- PDF report generation with charts

## How to Run
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure MongoDB connection strings in `/backend/utils/db.js`
3. Start the server:
   ```bash
   npm start
   ```

## API Endpoints
- `POST /api/tests/run`
- `POST /api/tests/range`
- `POST /api/tests/prefix`
- `POST /api/tests/age`
- `GET  /api/tests/history`
- `POST /api/tests/report/pdf`

## PDF & Chart Generation
- Uses PDFKit and chartjs-node-canvas

---

See the main README for full platform instructions.
