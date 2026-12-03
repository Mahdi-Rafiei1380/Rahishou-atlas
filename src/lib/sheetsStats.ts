import { AtlasLiveStats } from '../types/atlas';
import { CONTACT_CONFIG } from './constants';

const STATS_CACHE_KEY = 'rahishou_atlas_live_stats_v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function getCachedSheetsStats(): AtlasLiveStats | null {
  try {
    const raw = localStorage.getItem(STATS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { timestamp: number; data: AtlasLiveStats };
    if (!parsed || !parsed.data) return null;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return parsed.data;
    return parsed.data;
  } catch (_) {
    return null;
  }
}

/**
 * Fetches live submission counts (ideas & feedback) from the Google Apps Script `doGet?action=stats` endpoint.
 * Ready to be wired into QuickStats or Dashboard widgets whenever needed.
 */
export async function fetchSheetsStats(timeoutMs = 6000): Promise<AtlasLiveStats | null> {
  const baseUrl =
    CONTACT_CONFIG.googleSheetIdeasWebhookUrl || CONTACT_CONFIG.googleSheetWebhookUrl;
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = new URL(baseUrl);
    url.searchParams.set('action', 'stats');

    const res = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!res.ok) return getCachedSheetsStats();

    const json = await res.json();
    if (json && json.status === 'ok') {
      const stats: AtlasLiveStats = {
        ideasCount: Number(json.ideasCount) || 0,
        feedbackCount: Number(json.feedbackCount) || 0,
        byMacro: json.byMacro || {},
        byDomain: json.byDomain || {},
        updatedAt: json.updatedAt || new Date().toISOString(),
      };
      try {
        localStorage.setItem(
          STATS_CACHE_KEY,
          JSON.stringify({ timestamp: Date.now(), data: stats })
        );
      } catch (_) {}
      return stats;
    }
    return getCachedSheetsStats();
  } catch (_) {
    return getCachedSheetsStats();
  } finally {
    clearTimeout(timer);
  }
}
