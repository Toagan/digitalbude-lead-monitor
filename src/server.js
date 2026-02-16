require("dotenv").config();
const http = require("http");
const cron = require("node-cron");
const { run } = require("./job");
const logger = require("./logger");

const PORT = parseInt(process.env.PORT || "3000", 10);
const CRON_SCHEDULE = process.env.CRON_SCHEDULE || "0 */6 * * *";

// Health check server
const server = http.createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", uptime: process.uptime() }));
    return;
  }

  if (req.method === "POST" && req.url === "/trigger") {
    res.writeHead(202, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Job triggered" }));
    run().catch((err) =>
      logger.error("Triggered run failed", { error: err.message })
    );
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(PORT, () => {
  logger.info(`Health server listening on port ${PORT}`);
});

// Schedule cron
cron.schedule(CRON_SCHEDULE, () => {
  logger.info("Cron triggered");
  run().catch((err) =>
    logger.error("Scheduled run failed", { error: err.message })
  );
});

logger.info(`Cron scheduled: ${CRON_SCHEDULE}`);

// Run once on startup
run().catch((err) =>
  logger.error("Startup run failed", { error: err.message })
);
