const fs = require("fs");
const path = require("path");
const logger = require("./logger");
const { sleep } = require("./utils");

const WEBHOOK_URL = process.env.CLAY_WEBHOOK_URL;

function buildPayload(jobData, searchTerm, category) {
  return {
    ...jobData,
    job_url: `https://www.arbeitsagentur.de/jobsuche/jobdetail/${jobData.refnr}`,
    _meta: {
      source: "arbeitsagentur",
      monitor: "digitalbude-lead-monitor",
      matched_search_term: searchTerm,
      matched_category: category,
      scraped_at: new Date().toISOString(),
      pipeline_version: "1.0.0",
    },
  };
}

async function sendBatch(payloads) {
  if (!WEBHOOK_URL) {
    const outPath = path.resolve("./data/latest_run.json");
    fs.writeFileSync(outPath, JSON.stringify(payloads, null, 2));
    logger.info(`No CLAY_WEBHOOK_URL set. Wrote ${payloads.length} leads to ${outPath}`);
    return payloads.length;
  }

  let sent = 0;
  for (const payload of payloads) {
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        sent++;
      } else {
        logger.error("Webhook send failed", {
          status: res.status,
          refnr: payload.refnr,
        });
      }
    } catch (err) {
      logger.error("Webhook send error", {
        error: err.message,
        refnr: payload.refnr,
      });
    }
    await sleep(200);
  }

  logger.info(`Sent ${sent}/${payloads.length} leads to Clay`);
  return sent;
}

module.exports = { buildPayload, sendBatch };
