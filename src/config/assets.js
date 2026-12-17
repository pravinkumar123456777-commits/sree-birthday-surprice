import manifest from 'virtual:asset-manifest';

const manifestFiles = manifest?.files ?? [];
const urlMap = new Map(
  manifestFiles.map((file) => [file.url.toLowerCase(), file.url])
);

const IMAGE_EXT_RE = /\.(jpg|jpeg|png|webp|gif)$/i;

function getFileName(url) {
  if (!url) return '';
  const parts = url.split('/');
  return parts[parts.length - 1] || '';
}

function resolveAsset(preferredPaths = [], fallbackMatcher = null) {
  for (const candidate of preferredPaths) {
    const match = urlMap.get(candidate.toLowerCase());
    if (match) {
      return {
        url: match,
        name: getFileName(match),
        exists: true,
        expectedPath: preferredPaths[0],
      };
    }
  }

  if (fallbackMatcher) {
    const fallbackFile = manifestFiles.find((file) => fallbackMatcher(file));
    if (fallbackFile) {
      return {
        url: fallbackFile.url,
        name: fallbackFile.name,
        exists: true,
        expectedPath: preferredPaths[0],
      };
    }
  }

  return {
    url: null,
    name: '',
    exists: false,
    expectedPath: preferredPaths[0] || '',
  };
}

function resolveAllGiftImages() {
  const giftFiles = manifestFiles
    .filter(
      (file) =>
        IMAGE_EXT_RE.test(file.ext) &&
        (/\/assets\/gifts\//i.test(file.url) || /^gift[-_ ]?\d+/i.test(file.name))
    )
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  return giftFiles.map((file, idx) => ({
    id: `gift-${idx + 1}`,
    name: file.name,
    url: file.url,
    exists: true,
  }));
}

export const ASSETS = {
  audio: resolveAsset(
    [
      '/assets/audio/song.mp3',
      '/assets/audio/song.mpeg',
      '/assets/song.mp3',
      '/assets/song.mpeg',
    ],
    (file) => /\.(mp3|mpeg|wav|ogg|m4a)$/i.test(file.ext)
  ),

  video: resolveAsset(
    ['/assets/video/final-video.mp4', '/assets/final-video.mp4'],
    (file) => /\.(mp4|webm|mov)$/i.test(file.ext)
  ),

  fatherDaughterMoon: resolveAsset(
    [
      '/assets/images/moon-photo.jpg',
      '/assets/images/moon-photo.jpeg',
      '/assets/images/moon-photo.png',
      '/assets/images/moon-photo.webp',
      '/assets/images/father-daughter-moon.jpg',
      '/assets/images/father-daughter-moon.png',
    ],
    (file) =>
      IMAGE_EXT_RE.test(file.ext) &&
      /(moon[-_ ]?photo|father|daughter|cherry|under[-_ ]?the[-_ ]?same[-_ ]?moon)/i.test(file.name)
  ),

  finalNoteImage: resolveAsset(
    [
      '/assets/images/final-letter.jpg',
      '/assets/images/final-letter.jpeg',
      '/assets/images/final-letter.png',
      '/assets/images/final-letter.webp',
      '/assets/images/final-note.jpg',
      '/assets/images/final-note.png',
    ],
    (file) =>
      IMAGE_EXT_RE.test(file.ext) &&
      /(final[-_ ]?letter|final[-_ ]?note|handwritten|pink[-_ ]?note|envelope[-_ ]?letter)/i.test(file.name)
  ),

  finalPhoto: resolveAsset(
    [
      '/assets/images/final-photo.png',
      '/assets/images/final-photo.jpg',
      '/assets/images/final-photo.jpeg',
      '/assets/images/final-photo.webp',
    ],
    (file) =>
      IMAGE_EXT_RE.test(file.ext) &&
      /(final[-_ ]?photo|knight|princess)/i.test(file.name)
  ),

  gifts: {
    gift1: resolveAsset(
      ['/assets/gifts/gift1.jpg', '/assets/gift1.jpg', '/assets/gifts/gift1.jpeg', '/assets/gifts/gift1.png', '/assets/gifts/gift1.webp'],
      (file) => /gift[-_ ]?1\.(jpg|jpeg|png|webp|gif)$/i.test(file.name)
    ),
    gift2: resolveAsset(
      ['/assets/gifts/gift2.jpg', '/assets/gift2.jpg', '/assets/gifts/gift2.jpeg', '/assets/gifts/gift2.png', '/assets/gifts/gift2.webp'],
      (file) => /gift[-_ ]?2\.(jpg|jpeg|png|webp|gif)$/i.test(file.name)
    ),
    gift3: resolveAsset(
      ['/assets/gifts/gift3.jpg', '/assets/gift3.jpg', '/assets/gifts/gift3.jpeg', '/assets/gifts/gift3.png', '/assets/gifts/gift3.webp'],
      (file) => /gift[-_ ]?3\.(jpg|jpeg|png|webp|gif)$/i.test(file.name)
    ),
  },

  giftPhotos: resolveAllGiftImages(),
};

export function getDiscoveredAssets() {
  return manifestFiles;
}
