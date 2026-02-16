/**
 * Occupation (Beruf) whitelist for social media job filtering.
 * Only jobs whose `beruf` field contains one of these patterns (substring match)
 * will be sent to Clay. All others are marked as seen but skipped.
 *
 * Focused on social media, content, and digital marketing roles
 * relevant to Digitalbude's service offering.
 */

const berufWhitelist = [
  // Social Media
  "Social-Media",
  "Social Media",
  "Community-Manager",

  // Content & Creative
  "Content-Manager",
  "Content Manager",
  "Online-Redakteur",
  "Mediengestalter",
  "Medienfachkraft",
  "Mediendesigner",

  // Marketing
  "Onlinemarketing",
  "Online-Marketing",
  "Marketingmanager",
  "Marketing-Manager",
  "Marketingfachkraft",
  "Marketing-Kommunikation",
  "Digital-Marketing",
  "Performance-Marketing",

  // PR & Communications
  "PR-Manager",
  "PR-Berater",
  "Kommunikationsmanager",

  // Advertising & Copy
  "Werbetexter",
  "Texter",
];

module.exports = { berufWhitelist };
