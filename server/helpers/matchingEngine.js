import { findOpenLostItems, findOpenFoundItems } from "../models/Item.js";
import { createMatch } from "../models/Match.js";
import { createNotification } from "../models/Notification.js";
import { findItemById } from "../models/Item.js";
import { findUserById } from "../models/User.js";

// ----------------------------
// Configuration
// ----------------------------

const MATCH_THRESHOLD = 60; // Minimum score to create a match

// Weights (must sum to 100)
const WEIGHTS = {
  category: 30,
  location: 25,
  description: 25,
  date: 15,
  time: 5,
};

// ----------------------------
// Utility functions
// ----------------------------

function normalizeText(text) {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractKeywords(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  return normalized.split(" ").filter((w) => w.length > 2);
}

function jaccardSimilarity(setA, setB) {
  if (!setA.length || !setB.length) return 0;

  const A = new Set(setA);
  const B = new Set(setB);

  const intersection = new Set([...A].filter((x) => B.has(x)));
  const union = new Set([...A, ...B]);

  return intersection.size / union.size;
}

function dateDiffInDays(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  // timeStr format: "HH:MM:SS" or "HH:MM"
  const parts = timeStr.split(":");
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1] || "0", 10);
  return hours * 60 + minutes;
}

function timeSimilarity(time1, time2) {
  const t1 = timeToMinutes(time1);
  const t2 = timeToMinutes(time2);

  if (t1 === null || t2 === null) return 0.5; // neutral if missing

  const diff = Math.abs(t1 - t2);
  if (diff === 0) return 1;
  if (diff <= 30) return 0.9;
  if (diff <= 60) return 0.7;
  if (diff <= 120) return 0.5;
  if (diff <= 240) return 0.3;
  return 0.1;
}

// ----------------------------
// Core matching logic
// ----------------------------

function computeMatchScore(lost, found) {
  let score = 0;

  // 1. Category match (exact)
  const categoryMatch =
    normalizeText(lost.category) === normalizeText(found.category);
  score += categoryMatch ? WEIGHTS.category : 0;

  // 2. Location similarity (keyword-based)
  const lostLocationWords = extractKeywords(lost.location);
  const foundLocationWords = extractKeywords(found.location);
  const locationSim = jaccardSimilarity(lostLocationWords, foundLocationWords);
  score += locationSim * WEIGHTS.location;

  // 3. Description similarity (keyword-based)
  const lostDescWords = extractKeywords(lost.description);
  const foundDescWords = extractKeywords(found.description);
  const descSim = jaccardSimilarity(lostDescWords, foundDescWords);
  score += descSim * WEIGHTS.description;

  // 4. Date similarity
  const dateDiff = dateDiffInDays(lost.date, found.date);
  let dateScore = 0;
  if (dateDiff === 0) dateScore = 1;
  else if (dateDiff === 1) dateScore = 0.8;
  else if (dateDiff === 2) dateScore = 0.5;
  else if (dateDiff <= 5) dateScore = 0.2;
  else dateScore = 0;

  score += dateScore * WEIGHTS.date;

  // 5. Time similarity
  const timeSim = timeSimilarity(lost.time, found.time);
  score += timeSim * WEIGHTS.time;

  // Normalize to 0–100
  return Math.min(100, Math.max(0, Math.round(score)));
}

function buildMatchReason(lost, found, scoreBreakdown) {
  const reasons = [];

  if (scoreBreakdown.category) {
    reasons.push("Category match");
  }
  if (scoreBreakdown.location > 0.5) {
    reasons.push("Similar location");
  }
  if (scoreBreakdown.description > 0.3) {
    reasons.push("Similar description");
  }
  if (scoreBreakdown.date >= 0.8) {
    reasons.push("Same or nearby date");
  }
  if (scoreBreakdown.time >= 0.7) {
    reasons.push("Similar time");
  }

  return reasons.length ? reasons.join(", ") : "Weak attribute overlap";
}

// ----------------------------
// Main functions
// ----------------------------

/**
 * Generate matches for a newly created item.
 * item: { id, type, user_id, item_name, category, description, location, date, time, ... }
 */
export async function generateMatchesForItem(item) {
  const oppositeType = item.type === "LOST" ? "FOUND" : "LOST";

  let candidates;
  if (oppositeType === "FOUND") {
    candidates = await findOpenFoundItems();
  } else {
    candidates = await findOpenLostItems();
  }

  // Filter out self (shouldn't happen, but safe)
  candidates = candidates.filter((c) => c.id !== item.id);

  const createdMatches = [];

  for (const candidate of candidates) {
    const lost = item.type === "LOST" ? item : candidate;
    const found = item.type === "FOUND" ? item : candidate;

    const score = computeMatchScore(lost, found);

    if (score < MATCH_THRESHOLD) continue;

    // Optional: compute breakdown for reason (simplified here)
    const categoryMatch =
      normalizeText(lost.category) === normalizeText(found.category);
    const locationSim = jaccardSimilarity(
      extractKeywords(lost.location),
      extractKeywords(found.location),
    );
    const descSim = jaccardSimilarity(
      extractKeywords(lost.description),
      extractKeywords(found.description),
    );
    const dateDiff = dateDiffInDays(lost.date, found.date);
    const dateScore =
      dateDiff === 0 ? 1 : dateDiff === 1 ? 0.8 : dateDiff === 2 ? 0.5 : 0.2;
    const timeSimScore = timeSimilarity(lost.time, found.time);

    const matchReason = buildMatchReason(lost, found, {
      category: categoryMatch,
      location: locationSim,
      description: descSim,
      date: dateScore,
      time: timeSimScore,
    });

    const match = await createMatch({
      lost_item_id: lost.id,
      found_item_id: found.id,
      match_score: score,
      match_reason: matchReason,
      status: "PENDING",
    });

    createdMatches.push(match);

    // Notify lost item owner
    const lostOwner = await findUserById(lost.user_id);
    if (lostOwner) {
      await createNotification({
        user_id: lost.user_id,
        message: `A possible match has been found for your lost item "${lost.item_name}" (Match Score: ${score}%).`,
      });
    }

    // Notify found item owner
    const foundOwner = await findUserById(found.user_id);
    if (foundOwner) {
      await createNotification({
        user_id: found.user_id,
        message: `Your found item "${found.item_name}" matches a lost report "${lost.item_name}" (Match Score: ${score}%).`,
      });
    }
  }

  return createdMatches;
}

/**
 * Optional: regenerate matches for an existing item
 * (useful if you update description/location/etc.)
 */
export async function regenerateMatchesForItem(item) {
  // You could delete existing matches for this item and re-run generateMatchesForItem
  // For now, just call generateMatchesForItem.
  return generateMatchesForItem(item);
}
