const logger = require("./logger");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function retry(fn, { attempts = 3, baseDelay = 1000 } = {}) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === attempts) throw err;
      const delay = baseDelay * Math.pow(2, i - 1);
      logger.warn(`Attempt ${i}/${attempts} failed, retrying in ${delay}ms`, {
        error: err.message,
      });
      await sleep(delay);
    }
  }
}

module.exports = { sleep, retry };
