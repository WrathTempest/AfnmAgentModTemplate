import type { BugReportData } from '../components/hooks/analytics/types';

export const MAX_BUG_REPORT_ARCHIVE_BYTES = 100 * 1024 * 1024;
const INLINE_ARCHIVE_BYTES = 21 * 1024 * 1024;
// Six MiB of ZIP bytes becomes eight MiB of base64, below the HTTP request cap.
export const BUG_REPORT_CHUNK_BASE64_LENGTH = 8 * 1024 * 1024;

/** Keeps the existing endpoint and authentication, including for older clients. */
export async function postBugReport(
  endpoint: string,
  apiKey: string,
  report: BugReportData,
): Promise<Response> {
  const archiveBytes =
    (report.zipBase64.length / 4) * 3 -
    (report.zipBase64.endsWith('==') ? 2 : report.zipBase64.endsWith('=') ? 1 : 0);
  if (archiveBytes > MAX_BUG_REPORT_ARCHIVE_BYTES) {
    return new Response('Bug report exceeds the 100 MiB upload limit', { status: 413 });
  }
  const post = (body: object) =>
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey },
      body: JSON.stringify(body),
    });
  if (archiveBytes <= INLINE_ARCHIVE_BYTES) return post(report);

  const { zipBase64, ...metadata } = report;
  for (let offset = 0; offset < zipBase64.length; offset += BUG_REPORT_CHUNK_BASE64_LENGTH) {
    const response = await post({
      action: 'uploadChunk',
      reportId: report.reportId,
      playerId: report.playerId,
      timestamp: report.timestamp,
      archiveBytes,
      chunkIndex: offset / BUG_REPORT_CHUNK_BASE64_LENGTH,
      zipBase64: zipBase64.slice(offset, offset + BUG_REPORT_CHUNK_BASE64_LENGTH),
    });
    if (!response.ok) {
      // Keep queued captures if the game updates before the server deployment.
      if (response.status === 400 && response.headers.get('X-Bug-Report-Upload-Version') !== '2') {
        return new Response('Server update pending for large bug reports', { status: 503 });
      }
      return response;
    }
    // Drain successful chunk replies so Node's main-process uploader can reuse
    // the connection for the next chunk rather than retaining unread bodies.
    await response.arrayBuffer();
  }
  // Only this final request publishes the report for the issue monitor.
  return post({ ...metadata, archiveBytes });
}
