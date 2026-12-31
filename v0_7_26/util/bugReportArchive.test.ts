import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { expect, it } from 'vitest';
import { buildBugReportArchive } from '../../electron/main/bugReportArchive';

it('includes the latest game log in an ordinary report, including writes still buffered at submission', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'afnm-report-'));
  const log = createWriteStream(path.join(folder, 'launch.txt'), { flags: 'a' });
  try {
    const tail = 'x'.repeat(256 * 1024 - 19) + 'Combat render error';
    log.write('Earlier session output\n');
    log.write(tail);
    const files = unzipSync(
      await buildBugReportArchive({ 'save.json': '{}' }, 'screenshot.webp', log),
    );
    expect(strFromU8(files['console.log'])).toBe(tail);
    expect(strFromU8(files['save.json'])).toBe('{}');
  } finally {
    const closed = once(log, 'close');
    log.end();
    await closed;
    await rm(folder, { recursive: true });
  }
});
