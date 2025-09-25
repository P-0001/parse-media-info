import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Regex patterns for extracting media information.
 * Each pattern should contain either none or two capturing groups.
 * If two groups: 1st is raw, 2nd is clean.
 */
const patterns = {
    season: /([Ss]?([0-9]{1,2}))[Eex]/,
    episode: /([Eex]([0-9]{2})(?:[^0-9]|$))/,
    // capped at 2029
    year: /([\[\(]?((?:19[0-9]{2}|20[0-2][0-9]))[\]\)]?)/,
    resolution: /(([0-9]{3,4}p))[^M]/,
    quality: /(?:PPV\.)?[HP]DTV|(?:HD)?CAM|BRRip|BDRip|DVDRip|WEBRip|WEB[- ]?DL(?: DVDRip)?|HDRip|CamRip|WEBBrip|BluRay|DvDScr|HDTV|HD|4K|2160p/i,
    codec: /xvid|x264|h\.?264/i,
    audio: /MP3|DD5\.?1|Dual[\- ]Audio|LiNE|DTS|AAC(?:\.?2\.0)?|AC3(?:\.5\.1)?/,
    group: /(- ?([^-]+(?:-={[^-]+-?$)?))$/,
    region: /R[0-9]/,
    extended: /EXTENDED/,
    hardcoded: /HC/,
    proper: /PROPER/,
    repack: /REPACK/,
    container: /MKV|AVI/,
    widescreen: /WS/,
    website: /^(\[ ?([^\]]+?) ?\])/,
    language: /rus\.eng/,
    garbage: /1400Mb|3rd Nov| ((Rip))/
};

const CLEANUP_PATTERNS = [
    /\b(1080p|720p|480p|2160p|4K|UHD|HDR|IMAX)\b/gi,
    /\b(BluRay|BDRip|DVDRip|WEBRip|HDTV|CAM|TS|WEB-DL|WEBDL)\b/gi,
    /\b(x264|x265|H264|H265|HEVC|AVC)\b/gi,
    /\b(AAC|AC3|DTS|MP3|FLAC|DD\+?\d+\.\d+|DDP\d+\.\d+|DDPA?\d+\.\d+)\b/gi,
    /\b(10bit|8bit|6CH|5\.1|7\.1|Atmos)\b/gi,
    /\b(INTERNAL|PROPER|REPACK|LIMITED|EXTENDED|UNRATED|DIRECTORS|CUT|YTS|YTS\.MX|YIFY)\b/gi,
    /\b(AMZN|iTunes|HMAX|DS4K|ESub|DV|Pahe\.in|ViSTA|MeGusta|ELiTE|PSA|d3g|ETHEL|AAC5\.1|AAC5 1)\b/gi,
    /\b(MoviesHUB\.SBS|MoviesHUB SBS|EZTVx\.to)\b/gi,
    /\[(.*?)\]/g, // Remove content in brackets
    /\{(.*?)\}/g, // Remove content in braces
    /\(((?!19|20)\d{2}|(?!19|20)\d{4})\)/g, // Remove parentheses with non-year numbers
    /[\.\_\s]+/g, // Replace dots, underscores with spaces
];

/**
 * Escapes special regex characters in a string.
 * @param {string} string - The string to escape.
 * @returns {string} The escaped string.
 */
function escapeRegex(string) {
    return string.replace(/[\-\[\]{}()*+?.,\\\^$|#\s]/g, '\\$&');
}

const types = {
    season: 'integer',
    episode: 'integer',
    year: 'integer',
    extended: 'boolean',
    hardcoded: 'boolean',
    proper: 'boolean',
    repack: 'boolean',
    widescreen: 'boolean'
};

/**
 * Parses a media file name and extracts information.
 * @param {string} fileName or filePath - The file name to parse.
 * @returns {object} Parsed media information.
 */
export function parseMediaInfo(fileName) {
    if (typeof fileName !== 'string') {
        throw new Error('fileName must be a string');
    }

    if (!fileName || fileName.length < 1) {
        throw new Error('fileName must not be empty');
    }

    // If a full path is provided, reduce to basename for parsing
    fileName = path.basename(fileName);
    fileName = fileName.replace(/\[|\]/g, ' ');

    const result = {};
    let titleStart = 0;
    let titleEnd = fileName.length;
    const matches = [];
    let map = null;

    // Find all matches
    for (const [key, pattern] of Object.entries(patterns)) {
        const match = fileName.match(pattern);
        if (!match) continue;

        const index = {
            raw: match[1] ? 1 : 0,
            clean: match[1] ? 2 : 0
        };

        let clean;
        if (types[key] === 'boolean') {
            clean = true;
        } else {
            clean = match[index.clean];
            if (types[key] === 'integer') {
                clean = parseInt(clean, 10);
            }
        }

        // Special handling for group
        if (key === 'group') {
            if (clean.match(patterns.codec) || clean.match(patterns.quality)) {
                continue;
            }
            // Don't set group yet, might be episodeName
        }

        if (key === 'episode') {
            map = fileName.replace(match[index.raw], '{episode}');
        }

        result[key] = clean;
        matches.push({ key, match, raw: match[index.raw], clean });
    }

    if (key === 'episode') {
      map = normalized.replace(match[index.raw], '{episode}');
    }

    result[key] = clean;
    matches.push({ key, match, raw: match[index.raw], clean });
  }

  // Title bounds from matches
  const sortedMatches = matches
    .filter(m => m && m.match && typeof m.match.index === 'number')
    .sort((a, b) => a.match.index - b.match.index);

  for (const { match } of sortedMatches) {
    if (match.index === 0) titleStart = match[0].length;
    else if (match.index < titleEnd) titleEnd = match.index;
  }

  // Episode name directly after SxxEyy until next part
  if (!result.episodeName) {
    const ep = matches.find(m => m.key === 'episode' && m.match && typeof m.match.index === 'number');
    if (ep) {
      const epEnd = ep.match.index + ep.match[0].length;
      const next = sortedMatches.find(m => m.match.index > ep.match.index);
      const boundary = next ? next.match.index : normalized.length;
      if (boundary > epEnd) {
        let seg = normalized.substring(epEnd, boundary)
          .replace(/^[\s.\-:_]+/, ' ')
          .replace(/\[(.*?)\]/g, ' ')
          .replace(/\{(.*?)\}/g, ' ')
          .replace(/\((?!19|20)\d{2,4}\)/g, ' ')
          .replace(/[._]+/g, ' ')
          .replace(/\s{2,}/g, ' ')
          .trim();
        if (seg && !/^(1080p|720p|480p|2160p|4K|UHD|HDR|IMAX)$/i.test(seg)) {
          result.episodeName = seg;
        }
      }
    }
  }

  // Title cleanup
  let rawTitle = normalized.substring(titleStart, titleEnd).split('(')[0];
  let cleanTitle = rawTitle.replace(/^ -/, '');
  if (cleanTitle.indexOf(' ') === -1 && cleanTitle.indexOf('.') !== -1) {
    cleanTitle = cleanTitle.replace(/\./g, ' ');
  }
  cleanTitle = cleanTitle.replace(/_/g, ' ').replace(/([\(_]|- )$/, '').trim();
  // Light cleanup using high-signal patterns (avoid stripping real words)
  for (const rx of CLEANUP_PATTERNS.slice(0, -1)) cleanTitle = cleanTitle.replace(rx, ' ');
  cleanTitle = cleanTitle.replace(/\s{2,}/g, ' ').trim();
  result.title = cleanTitle;

  // Excess: remove all matched parts + title + episodeName
  let excessRaw = normalized;
  for (const { raw } of matches) excessRaw = excessRaw.replace(raw, ' ');
  if (titleEnd > titleStart) {
    const titleSlice = normalized.substring(titleStart, titleEnd);
    if (titleSlice) excessRaw = excessRaw.replace(titleSlice, ' ');
  }
  if (result.episodeName) excessRaw = excessRaw.replace(result.episodeName, ' ');
  // Normalize excess
  for (const rx of CLEANUP_PATTERNS) excessRaw = excessRaw.replace(rx, ' ');
  excessRaw = excessRaw
    .replace(/\((?!19|20)\d{2,4}\)/g, ' ')
    .replace(/[._-]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const excessParts = excessRaw.length ? excessRaw.split(' ').filter(Boolean) : [];

  // Group: if trailing token plus group suffix exists, treat as group
  if (excessParts.length > 0) {
    const groupMatch = normalized.match(patterns.group);
    if (groupMatch && normalized.endsWith(groupMatch[0])) {
      const candidate = `${excessParts[excessParts.length - 1]}${groupMatch[1]}`;
      if (!candidate.match(patterns.codec) && !candidate.match(patterns.quality)) {
        result.group = candidate;
        excessParts.pop();
      }
    }
  }

  if (excessParts.length > 0) {
    result.excess = excessParts.length === 1 ? excessParts[0] : excessParts;
  }

  return result;
}
