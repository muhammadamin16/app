// The deployment shown in the user's mobile website screenshot.
const productionUrl = 'https://bakeuuz-production.up.railway.app/';

function resolveSiteUrl(value) {
  if (!value?.trim()) return productionUrl;
  const url = new URL(value.trim());
  if (url.username || url.password || (url.protocol !== 'https:' && (url.protocol !== 'http:' || !__DEV__))) {
    throw new Error('EXPO_PUBLIC_BAKEU_SITE_URL must be an HTTPS URL, or an HTTP URL during development.');
  }
  return url.href;
}

export const siteUrl = resolveSiteUrl(process.env.EXPO_PUBLIC_BAKEU_SITE_URL);
export const siteOrigin = new URL(siteUrl).origin;
