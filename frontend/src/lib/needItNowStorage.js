const DEMO_REQUIREMENTS_KEY = 'nearby_demo_requirements_v1';
const DEMO_OFFERS_KEY = 'nearby_demo_offers_v1';

function readJsonList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonList(key, items) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function loadLocalDemoRequirements() {
  return readJsonList(DEMO_REQUIREMENTS_KEY);
}

export function saveLocalDemoRequirements(items) {
  return writeJsonList(DEMO_REQUIREMENTS_KEY, items);
}

export function loadLocalDemoOffers() {
  return readJsonList(DEMO_OFFERS_KEY);
}

export function saveLocalDemoOffers(items) {
  return writeJsonList(DEMO_OFFERS_KEY, items);
}
