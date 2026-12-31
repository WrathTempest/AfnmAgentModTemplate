/**
 * Utility function to safely encode URLs for CSS url() functions.
 * Returns the URL wrapped in double quotes so callers can use url(${safeUrlEncode(x)})
 * and get url("..."), which correctly handles parentheses in filenames.
 * @param url The URL or path to encode
 * @returns A double-quoted, safely encoded URL string for use inside CSS url()
 */
export function safeUrlEncode(url: string): string {
  if (!url) return '""';

  // First convert to string if it's not already a string
  const urlString = String(url);

  // Check if this is already a file:// URL
  if (urlString.startsWith('file:///')) {
    // For file URLs, we need special handling to avoid double-encoding
    try {
      // First decode in case it's already encoded (prevents double encoding)
      const decodedUrl = decodeURI(urlString);

      // Parse the URL to get the path portion
      const filePath = decodedUrl.substring(8); // Remove 'file:///' prefix

      // Now properly encode the path portion, paying special attention to parentheses
      const encodedPath = filePath
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29')
        .replace(/\s/g, '%20')
        .replace(/#/g, '%23')
        .replace(/"/g, '%22')
        .replace(/\\/g, '/'); // Convert Windows backslashes to forward slashes

      return `"file:///${encodedPath}"`;
    } catch (e) {
      console.error('Error processing file URL:', e);
      return `"${urlString}"`;
    }
  }

  // For other non-file URLs or regular paths
  // Normalize backslashes first
  const normalized = urlString.replace(/\\/g, '/');

  // Decode in case already percent-encoded (prevents double encoding),
  // then re-encode. Apply # ? " replacements AFTER encodeURI since doing
  // them before causes double-encoding (%23 -> %2523 etc).
  try {
    const decoded = decodeURI(normalized);
    const encoded = encodeURI(decoded)
      .replace(/#/g, '%23')
      .replace(/\?/g, '%3F')
      .replace(/"/g, '%22');
    return `"${encoded}"`;
  } catch {
    const encoded = encodeURI(normalized)
      .replace(/#/g, '%23')
      .replace(/\?/g, '%3F')
      .replace(/"/g, '%22');
    return `"${encoded}"`;
  }
}
