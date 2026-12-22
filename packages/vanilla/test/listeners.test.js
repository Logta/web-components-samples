// Shadow DOM と innerHTML をそのまま動かすため、導入済みの Chrome で listeners.html を開いて
// 結果を読む。Chrome の場所は環境変数 CHROME_PATH で変えられる。
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { promisify } from 'node:util';
import { createServer } from 'vite';

const chromePath =
  process.env.CHROME_PATH ??
  {
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  }[process.platform] ??
  'google-chrome';

async function dumpDom(url) {
  const profile = await mkdtemp(join(tmpdir(), 'vanilla-test-'));
  try {
    const { stdout } = await promisify(execFile)(
      chromePath,
      ['--headless=new', '--no-first-run', `--user-data-dir=${profile}`, '--dump-dom', url],
      { timeout: 30_000 }
    );
    return stdout;
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

let result;

before(async () => {
  const server = await createServer({
    root: join(import.meta.dirname, '..'),
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, hmr: false },
  });
  try {
    await server.listen();
    const { port } = server.httpServer.address();
    const dom = await dumpDom(`http://127.0.0.1:${port}/test/listeners.html`);
    const json = dom.match(/<pre id="result">(.+?)<\/pre>/)?.[1];
    assert.ok(json, `listeners.html が結果を書き出さなかった:\n${dom}`);
    result = JSON.parse(json);
  } finally {
    await server.close();
  }
});

test('vanilla-button は1回のクリックで button-click を1回だけ発火する', () => {
  assert.equal(result.buttonAfterConnect, 1);
  assert.equal(result.buttonAfterReconnect, 1);
});

test('vanilla-dropdown は最初のクリックで開き、次のクリックで閉じる', () => {
  assert.deepEqual(result.dropdownOpen, [false, true, false]);
});

test('my-counter は付け直した後も1回のクリックで1だけ増減する', () => {
  assert.deepEqual(result.counter, [1, 2, 3, 2]);
});
