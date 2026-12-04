import { HttpError } from '../bigbang/http.js';

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const text = (value, limit) => typeof value === 'string' && value.length <= limit && value.trim() !== '';

function image(value) {
  if (typeof value !== 'string' || value.length > 600) return false;
  if (/^\/(?:assets|src\/assets)\/[a-zA-Z0-9/_\-.]+$/.test(value) && !value.includes('..')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port;
  } catch { return false; }
}

export function siteSettings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
    !text(value.brandName, 28) || typeof value.bonusesEnabled !== 'boolean' ||
    typeof value.wheelEnabled !== 'boolean' || !Array.isArray(value.banners) || value.banners.length > 12) {
    throw new HttpError(400, 'invalid site settings');
  }
  const banners = value.banners.map(banner => {
    if (!banner || !/^[A-Za-z0-9_-]{1,64}$/.test(banner.id ?? '') ||
      !['hero', 'side_top', 'side_bottom'].includes(banner.slot) || !text(banner.title, 100) ||
      !text(banner.description, 260) || !text(banner.buttonText, 40) ||
      !image(banner.desktopImage) || !image(banner.mobileImage) ||
      !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(banner.targetRoute ?? '') ||
      !Number.isInteger(banner.order) || banner.order < 0 || banner.order > 100 || typeof banner.active !== 'boolean') {
      throw new HttpError(400, 'invalid banner settings');
    }
    const { id, slot, title, description, buttonText, desktopImage, mobileImage, targetRoute, order, active } = banner;
    return { id, slot, title, description, buttonText, desktopImage, mobileImage, targetRoute, order, active };
  });
  if (new Set(banners.map(banner => banner.id)).size !== banners.length) throw new HttpError(400, 'duplicate banner');
  return { brandName: value.brandName, bonusesEnabled: value.bonusesEnabled, wheelEnabled: value.wheelEnabled, banners };
}

export async function adminChange(db, actor, payload) {
  if (db.kind !== 'neon') throw new HttpError(503, 'Neon administration unavailable');
  const { action, target, change, enabled, settings, request, reason } = payload;
  if (!uuid.test(request ?? '') || !['adjust_virtual', 'block_user', 'site_settings'].includes(action)) {
    throw new HttpError(400, 'invalid admin request');
  }
  if (action !== 'site_settings' && !uuid.test(target ?? '')) throw new HttpError(400, 'invalid account ID');
  if (action === 'block_user' && typeof enabled !== 'boolean') throw new HttpError(400, 'invalid access state');
  if (action === 'adjust_virtual' && (!Number.isInteger(change) || !change || Math.abs(change) > 1_000_000)) {
    throw new HttpError(400, 'invalid virtual adjustment');
  }
  if (action === 'adjust_virtual' && (!text(reason, 240) || reason.trim().length < 3)) {
    throw new HttpError(400, 'adjustment reason required');
  }
  const result = action === 'adjust_virtual' ? await db.rpc('admin_adjust_reason', {
    p_actor: actor, p_target: target, p_change: change, p_request: request, p_reason: reason,
  }) : await db.rpc('admin_mutate', {
    p_actor: actor, p_action: action, p_target: action === 'site_settings' ? null : target,
    p_change: null, p_enabled: action === 'block_user' ? enabled : null,
    p_settings: action === 'site_settings' ? siteSettings(settings) : null, p_request: request,
  });
  if (!result?.ok) throw new HttpError(409, result?.error ?? 'admin operation rejected');
  return result;
}
