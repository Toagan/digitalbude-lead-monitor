require("dotenv").config();
const { run } = require("./job");
const logger = require("./logger");

(async () => {
  try {
    logger.info("Starting one-shot job run...");
    await run();
    process.exit(0);
  } catch (err) {
    logger.error("Job failed", { error: err.message });
    process.exit(1);
  }
})();
