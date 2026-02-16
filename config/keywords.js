/**
 * Social media focused search keywords for Digitalbude lead generation.
 * Each category contains terms that identify companies hiring for
 * social media roles -- potential clients for a social media agency.
 *
 * Location: Nuremberg (Nurnberg), 100km radius
 * Source: Arbeitsagentur API v4
 */

const SEARCH_TERMS = [
  // --- Social Media Management ---
  { term: "Social Media Manager", category: "Social Media Management" },
  { term: "Social Media Betreuung", category: "Social Media Management" },
  { term: "Social Media Koordinator", category: "Social Media Management" },
  { term: "Social Media Specialist", category: "Social Media Management" },
  { term: "Social Media", category: "Social Media Management" },

  // --- Content Creation ---
  { term: "Content Creator", category: "Content Creation" },
  { term: "Content Manager", category: "Content Creation" },
  { term: "Social Media Redakteur", category: "Content Creation" },
  { term: "Online Redakteur", category: "Content Creation" },

  // --- Community & Engagement ---
  { term: "Community Manager", category: "Community & Engagement" },

  // --- Performance & Digital Marketing ---
  { term: "Performance Marketing", category: "Performance Marketing" },
  { term: "Social Media Marketing", category: "Performance Marketing" },
  { term: "Online Marketing Manager", category: "Performance Marketing" },
  { term: "Digital Marketing Manager", category: "Performance Marketing" },
];

module.exports = { SEARCH_TERMS };
