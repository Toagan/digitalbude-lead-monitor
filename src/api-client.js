const logger = require("./logger");
const { sleep, retry } = require("./utils");

const BASE_URL =
  "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobs";
const API_KEY = "jobboerse-jobsuche";

const LOCATION = "Nürnberg";
const RADIUS_KM = 100;

const publishedWithinDays = parseInt(
  process.env.PUBLISHED_WITHIN_DAYS || "1",
  10
);

async function fetchPage(term, page) {
  const params = new URLSearchParams({
    was: term,
    wo: LOCATION,
    umkreis: String(RADIUS_KM),
    page: String(page),
    size: "100",
    pav: "false",
    veroeffentlichtseit: String(publishedWithinDays),
  });

  const url = `${BASE_URL}?${params}`;

  const res = await retry(async () => {
    const r = await fetch(url, {
      headers: {
        "X-API-Key": API_KEY,
        "User-Agent":
          "Jobsuche/2.9.2 (de.arbeitsagentur.jobboerse; build:1077; iOS 15.1.0) Alamofire/5.4.4",
      },
    });
    if (!r.ok) {
      throw new Error(`API ${r.status}: ${r.statusText}`);
    }
    return r.json();
  });

  return res;
}

async function fetchJobsForTerm(term) {
  const allJobs = [];

  const firstPage = await fetchPage(term, 1);
  const total = firstPage.maxErgebnisse || 0;
  const jobs = firstPage.stellenangebote || [];
  allJobs.push(...jobs);

  if (total === 0) {
    logger.debug(`No results for "${term}"`, { total: 0 });
    return allJobs;
  }

  const totalPages = Math.ceil(total / 100);
  logger.debug(`"${term}": ${total} results across ${totalPages} pages`);

  for (let page = 2; page <= totalPages; page++) {
    await sleep(500);
    try {
      const data = await fetchPage(term, page);
      const pageJobs = data.stellenangebote || [];
      allJobs.push(...pageJobs);
      if (pageJobs.length < 100) break;
    } catch (err) {
      logger.error(`Failed to fetch page ${page} for "${term}"`, {
        error: err.message,
      });
      break;
    }
  }

  return allJobs;
}

module.exports = { fetchJobsForTerm };
