# Digitalbude Lead Monitor

Automated lead generation for [Digitalbude](https://digital-bude.de) -- monitors the Arbeitsagentur (German Federal Employment Agency) API for companies hiring social media roles within **100km of Nuremberg**, then pushes new leads to Clay via webhook.

**Why?** Companies actively hiring for social media positions are prime prospects for a social media agency. If they can't fill the role internally, they likely need agency support.

## How It Works

1. Queries the [Arbeitsagentur REST API v4](https://github.com/bundesAPI/jobsuche-api) with 14 social media keywords
2. Deduplicates results via SQLite (won't send the same job twice)
3. Filters by occupation whitelist (only social media / marketing roles pass through)
4. Sends new leads to Clay webhook (or saves to local JSON if no webhook configured)
5. Runs every 6 hours via Railway Cron

## Search Keywords

| Category | Keywords |
|---|---|
| Social Media Management | Social Media Manager, Social Media Betreuung, Social Media Koordinator, Social Media Specialist, Social Media |
| Content Creation | Content Creator, Content Manager, Social Media Redakteur, Online Redakteur |
| Community & Engagement | Community Manager |
| Performance Marketing | Performance Marketing, Social Media Marketing, Online Marketing Manager, Digital Marketing Manager |

## Setup

### Prerequisites

- Node.js 20+
- A Clay account with a webhook URL (optional for local testing)

### Local Development

```bash
git clone https://github.com/Toagan/digitalbude-lead-monitor.git
cd digitalbude-lead-monitor
npm install
cp .env.example .env
# Edit .env with your CLAY_WEBHOOK_URL

# Run once
npm run job

# Run server with cron
npm start
```

### Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `CLAY_WEBHOOK_URL` | No | -- | Clay webhook endpoint. If unset, saves to `data/latest_run.json` |
| `PORT` | No | `3000` | Health check server port |
| `LOG_LEVEL` | No | `info` | `debug` / `info` / `warn` / `error` |
| `PUBLISHED_WITHIN_DAYS` | No | `1` | Only fetch jobs published within N days |
| `DB_PATH` | No | `./data/seen_jobs.db` | SQLite database file path |
| `CRON_SCHEDULE` | No | `0 */6 * * *` | Cron schedule expression |

## Deploy to Railway

### 1. Create Two Services

**Main Service (Health + Backup Cron):**
- Source: this repo
- Start command: `npm start` (auto-detected)
- Add health check: `/health`

**Cron Job Service:**
- Source: this repo
- Start command: `npm run job`
- Cron schedule: `0 */6 * * *`

### 2. Shared Volume

Both services need a shared volume mounted at `/app/data` for the SQLite dedup database.

### 3. Environment Variables

Set `CLAY_WEBHOOK_URL` and optionally `LOG_LEVEL=debug` in Railway's service variables.

## Lead Data Schema

Each lead sent to Clay:

```json
{
  "refnr": "10001-1234567890-S",
  "titel": "Social Media Manager (m/w/d)",
  "beruf": "Social-Media-Manager/in",
  "arbeitgeber": "Example GmbH",
  "arbeitsort": {
    "plz": "90403",
    "ort": "Nurnberg",
    "region": "Bayern",
    "land": "Deutschland"
  },
  "job_url": "https://www.arbeitsagentur.de/jobsuche/jobdetail/10001-1234567890-S",
  "_meta": {
    "source": "arbeitsagentur",
    "monitor": "digitalbude-lead-monitor",
    "matched_search_term": "Social Media Manager",
    "matched_category": "Social Media Management",
    "scraped_at": "2026-02-16T08:00:00.000Z",
    "pipeline_version": "1.0.0"
  }
}
```

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check (returns `{"status":"ok"}`) |
| GET | `/` | Same as `/health` |
| POST | `/trigger` | Manually trigger a job run |

## License

ISC
