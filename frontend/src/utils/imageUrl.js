export function toDirectImageUrl(url) {
  if (!url) return url;

  // Google Drive share links are HTML pages, not images.
  if (url.includes('drive.google.com') || url.includes('drive.usercontent') || url.includes('googleusercontent')) {
    // Already a direct media URL.
    if (url.includes('googleusercontent') || url.includes('/uc?') || url.includes('uc?export')) {
      return url;
    }

    let id = null;

    // https://drive.google.com/file/d/<ID>/view
    const fileMatch = url.match(/file\/d\/([A-Za-z0-9_-]+)/);
    if (fileMatch) id = fileMatch[1];

    // https://drive.google.com/open?id=<ID>
    const openMatch = url.match(/[?&]id=([A-Za-z0-9_-]+)/);
    if (openMatch) id = openMatch[1];

    // https://drive.google.com/uc?id=<ID>
    const ucMatch = url.match(/[?&]id=([A-Za-z0-9_-]+)/);
    if (ucMatch) id = ucMatch[1];

    if (id) {
      return `https://drive.google.com/uc?export=view&id=${id}`;
    }
  }

  return url;
}

export function proxyMediaUrl(url) {
  if (!url) return url;
  const normalized = toDirectImageUrl(url);
  if (!normalized) return url;
  return `/api/media?url=${encodeURIComponent(normalized)}`;
}