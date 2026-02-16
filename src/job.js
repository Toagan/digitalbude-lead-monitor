const fs = require("fs");
const path = require("path");
const logger = require("./logger");
const { SEARCH_TERMS } = require("../config/keywords");
const { berufWhitelist } = require("../config/beruf-whitelist");
const { fetchJobsForTerm } = require("./api-client");
const dedup = require("./dedup");
const { buildPayload, sendBatch } = require("./webhook");
const { sleep } = require("./utils");

let running = false;

async function run() {
  if (running) {
    logger.warn("Job already running, skipping");
    return null;
  }

  running = true;
  const startTime = Date.now();

  const stats = {
    lastRun: new Date().toISOString(),
    durationSeconds: 0,
    totalFetched: 0,
    newLeads: 0,
    duplicatesSkipped: 0,
    filteredOut: 0,
    errors: 0,
    byCategory: {},
  };

  try {
    dedup.init();

    const newLeads = [];

    for (const { term, category } of SEARCH_TERMS) {
      logger.info(`Searching: "${term}" [${category}]`);

      try {
        const jobs = await fetchJobsForTerm(term);
        stats.totalFetched += jobs.length;

        for (const job of jobs) {
          const refnr = job.refnr;
          if (!refnr) continue;

          if (dedup.isJobSeen(refnr)) {
            stats.duplicatesSkipped++;
            continue;
          }

          dedup.markJobSeen(refnr, term, category);

          // Whitelist check on occupation field
          const beruf = (job.beruf || "").trim();
          if (beruf && !berufWhitelist.some((p) => beruf.includes(p))) {
            stats.filteredOut++;
            logger.debug(`Filtered out: "${beruf}"`, { refnr, term });
            continue;
          }

          const payload = buildPayload(job, term, category);
          newLeads.push(payload);
          stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
        }
      } catch (err) {
        stats.errors++;
        logger.error(`Error searching "${term}"`, { error: err.message });
      }

      await sleep(300);
    }

    if (newLeads.length > 0) {
      stats.newLeads = newLeads.length;
      await sendBatch(newLeads);
    } else {
      logger.info("No new leads found this run");
    }

    stats.durationSeconds = ((Date.now() - startTime) / 1000).toFixed(1);

    // Write stats
    const statsPath = path.resolve("./data/last_run_stats.json");
    fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));
    logger.info("Run complete", stats);

    return stats;
  } catch (err) {
    logger.error("Fatal error during run", { error: err.message });
    throw err;
  } finally {
    dedup.close();
    running = false;
  }
}

module.exports = { run };
