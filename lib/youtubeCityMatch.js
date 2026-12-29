/**
 * Pure matching & VideoObject JSON-LD builder for freeze-safe YouTube embeds.
 * Returns null unless a verified YouTube video explicitly matches citySlug or serviceSlug.
 */

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

function isVerifiedVideo(video) {
  if (!video || typeof video !== 'object') return false;
  const videoId = String(video.videoId || video.id || '').trim();
  const title = String(video.title || '').trim();
  if (!YOUTUBE_ID_RE.test(videoId) || !title) return false;
  return true;
}

function indexVideos(embedsData) {
  const map = new Map();
  for (const v of embedsData?.videos || []) {
    const id = String(v?.videoId || v?.id || '').trim();
    if (YOUTUBE_ID_RE.test(id)) map.set(id, v);
  }
  return map;
}

function resolveCandidate(ref, byId) {
  if (!ref) return null;
  if (typeof ref === 'string') return byId.get(ref.trim()) || null;
  if (typeof ref === 'object') return isVerifiedVideo(ref) ? ref : byId.get(String(ref.videoId || ref.id || '').trim()) || null;
  return null;
}

export function findMatchingCityVideo({ embedsData, citySlug = '', serviceSlug = '' } = {}) {
  if (!embedsData || typeof embedsData !== 'object') return null;
  const byId = indexVideos(embedsData);
  const normCity = String(citySlug || '').trim().toLowerCase();
  const normService = String(serviceSlug || '').trim().toLowerCase();

  // Prefer exact city + service video match, then city-only, then service-only
  const cityList = (normCity && Array.isArray(embedsData.byCity?.[normCity])) ? embedsData.byCity[normCity] : (normCity && embedsData.byCity?.[normCity] ? [embedsData.byCity[normCity]] : []);
  const serviceList = (normService && Array.isArray(embedsData.byService?.[normService])) ? embedsData.byService[normService] : (normService && embedsData.byService?.[normService] ? [embedsData.byService[normService]] : []);

  if (normCity && normService) {
    for (const ref of cityList) {
      const vid = resolveCandidate(ref, byId);
      const svcList = Array.isArray(vid?.serviceSlugs) ? vid.serviceSlugs : vid?.services;
      if (isVerifiedVideo(vid) && Array.isArray(svcList) && svcList.map((s) => String(s).toLowerCase()).includes(normService)) {
        return { ...vid, videoId: String(vid.videoId || vid.id).trim(), matchType: 'city_and_service' };
      }
    }
  }

  for (const ref of cityList) {
    const vid = resolveCandidate(ref, byId);
    if (isVerifiedVideo(vid)) {
      return { ...vid, videoId: String(vid.videoId || vid.id).trim(), matchType: 'city' };
    }
  }

  for (const ref of serviceList) {
    const vid = resolveCandidate(ref, byId);
    if (isVerifiedVideo(vid)) {
      return { ...vid, videoId: String(vid.videoId || vid.id).trim(), matchType: 'service' };
    }
  }

  return null;
}

export function buildVideoObjectSchema(video, cityName = '') {
  if (!isVerifiedVideo(video)) return null;
  const videoId = String(video.videoId || video.id).trim();
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
  const thumbnailUrl = String(video.thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`).trim();
  const description = String(
    video.description ||
    `Field inspection walkthrough by Foresight Home Inspections${cityName ? ` for ${cityName}, GA buyers and agents` : ' in Metro Atlanta, GA'}.`
  ).trim();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: String(video.title).trim(),
    description,
    thumbnailUrl: [thumbnailUrl],
    embedUrl,
    contentUrl: watchUrl,
    publisher: {
      '@type': 'Organization',
      name: 'Foresight Home Inspections, LLC',
      url: 'https://www.fhinspectionsatl.com',
    },
  };

  if (video.uploadDate || video.publishedAt) {
    schema.uploadDate = String(video.uploadDate || video.publishedAt).trim();
  }
  if (video.duration) {
    schema.duration = String(video.duration).trim();
  }
  return schema;
}
