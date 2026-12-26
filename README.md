# CloudWise

## Project overview

- **Project:** CloudWise
- **Name:** `[Your full name]` (replace this before submission)
- **University roll number:** 2500320101360
- **Problem chosen:** Problem 2 - CloudWise
- **Summary:** CloudWise compares cloud service models, recommends deployment choices, and simulates workload elasticity using fictional ABES rates.

## System parameters

The shared values are defined in [`src/config/cloudConfig.ts`](src/config/cloudConfig.ts).

| Parameter | Value |
| --- | ---: |
| Target utilization | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour; an instance added for an hour starts serving in the next hour |
| Month length | 720 hours (30 days) |
| IaaS capacity and on-demand rate | Small: 100 req/s, ₹4/hour; Medium: 200 req/s, ₹8/hour; Large: 400 req/s, ₹16/hour |
| Reserved IaaS | 40% discount, billed for all 720 hours |
| PaaS | 150 req/s per instance at ₹6/hour |
| SaaS | ₹150 per user per month |
| On-premise | ₹2,40,000 initial cost amortized over 36 months, plus ₹3,000/month upkeep; 400 req/s |
| Storage | ₹2 per GB-month |
| Data transfer out | ₹5 per GB |

Instances needed are `max(1, ceil(requests per second / (capacity × 0.70)))`.

## Technical architecture

```mermaid
flowchart LR
    U[Browser] -->|HTTPS| V[Vercel: Next.js UI and API routes\nPaaS]
    V -->|Mongoose over TLS\nMONGODB_URI| M[MongoDB Atlas database\nDBaaS / PaaS]
    V --> C[CloudWise calculator and recommendation logic\nserverless functions]
```

The frontend and REST API are one Next.js application. Deploy it to Vercel Hobby (PaaS/serverless) so the UI and API routes run together. Saved scenarios use MongoDB through Mongoose; use MongoDB Atlas M0 (DBaaS) for a zero-cost deployment. The app does not need object storage. `MONGODB_URI` must be configured in the deployment environment, never committed to Git.

## Proof of zero cost

- Intended services: Vercel Hobby and MongoDB Atlas M0. Confirm the actual selected plans in the provider dashboards before submission.
- The project uses fictional ABES prices only; it does not provision cloud compute or charge users.
- **Account declaration to complete before submission:** `[Confirm that no credit/debit card was entered and no paid or pay-as-you-go plan was started.]`

## Scaling to 800 users

Vercel can run stateless serverless requests concurrently, so the application tier can scale without storing scenario state in process memory. MongoDB Atlas M0 has a fixed 512 MB storage limit and limited throughput; the database is the first likely bottleneck under a simultaneous burst of 800 students, especially for scenario reads and writes. Requests may slow down or be throttled before the database limit is reached. Keep documents small, avoid unnecessary queries, and monitor provider limits. If usage exceeds the free tier, stay within the no-card/no-paid-plan rule and use an approved free database option or reduce the workload; do not assume an upgrade. The app's cost and elasticity results are simulations, not real autoscaling controls.

## Setup and API

Requirements: Node.js and npm.

```bash
npm install
```

Create `.env.local` from `.env.example` and set `MONGODB_URI` to a MongoDB connection string. Then run:

```bash
npm run dev
```

Open `http://localhost:3000`. `npm run build` creates a production build; `npm start` serves it locally after building.

| Method and path | Purpose | Request |
| --- | --- | --- |
| `GET /health` | Deployment health check; returns status, roll number, problem number, and deployed commit SHA (or `local`) | none |
| `GET /api/db-test` | Check the MongoDB connection | none |
| `POST /api/estimate` | Recommendation and monthly cost comparison | JSON below |
| `POST /api/elasticity` | 24-hour elasticity simulation | `{ "traffic": [/* 24 non-negative numbers */], "instanceCapacity": 100, "hourlyCost": 4 }` |
| `GET /api/scenarios` | List saved scenarios | none |
| `POST /api/scenarios` | Save a scenario in MongoDB | scenario JSON below |
| `GET /api/scenarios/{id}` | Read a saved scenario | none |
| `PUT /api/scenarios/{id}` | Update a saved scenario | scenario JSON below |
| `DELETE /api/scenarios/{id}` | Delete a saved scenario | none |

Example `POST /api/estimate` body:

```json
{
  "users": 100,
  "traffic": [20, 15, 10, 8, 5, 10, 25, 50, 80, 100, 120, 130, 140, 130, 120, 110, 100, 90, 80, 70, 60, 50, 40, 30],
  "storage": 100,
  "dataTransfer": 50,
  "needsOSControl": false,
  "dataOnCampus": false
}
```

The response includes `success`, `recommendation`, and `costs`, with compute, storage, and transfer details. Inputs require an integer user count of at least 1, exactly 24 finite non-negative traffic values, non-negative finite storage and transfer values, and boolean control/data-location flags. Invalid requests return HTTP 400 with a message.

Scenario JSON uses `name`, `users`, `traffic`, `storage`, `dataTransfer`, `needsOSControl`, and `dataOnCampus`.

## Important links

- Live demo: `[add deployed Vercel URL]`
- Health check: `[add deployed Vercel URL]/health`
- GitHub repository: https://github.com/Yatharth1107/Cloudwise-cloud-cost-advisor (create/push still pending)
- Demo video (2-3 minutes): `[add unlisted YouTube or view-enabled Drive URL]`

## Declaration

I declare that this is my own individual work and that I can explain every part of it. AI tools used: OpenAI Codex for README and deployment documentation assistance; verify and update this disclosure to reflect all tools actually used.
