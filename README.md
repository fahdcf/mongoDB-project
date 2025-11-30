# MongoDB Performance Benchmarking Platform

## Overview
A full-stack platform to benchmark and compare MongoDB performance between sharded and non-sharded setups. Includes backend API, PDF reporting, and enterprise dashboard UI.

## Structure
- `/backend` – Node.js Express API, PDFKit, chartjs-node-canvas
- `/frontend` – Next.js 14, TailwindCSS, ShadCN UI, Recharts
- `/scripts` – Utility scripts, dummy data

## How to Run
1. Install backend and frontend dependencies
2. Configure MongoDB connection strings
3. Start backend and frontend servers

## Features
- Run identical queries on both DBs
- Measure execution time, docs scanned, docs returned, indexes used, shards hit
- Unified comparison JSON
- PDF report generation
- Dashboard with KPIs, charts, test runner, reports, settings

## Documentation
- See `/backend/README.md` and `/frontend/README.md` for details

---

## Configuration
- MongoDB connection strings in `/backend/utils/db.js`
- Frontend API base URL in `/frontend/app/config.js`

## Example Benchmark Results
- Provided in `/scripts/dummyData.js`

## License
MIT
