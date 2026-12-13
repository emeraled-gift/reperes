/**
 * Minimal Chrome DevTools Protocol helper for local visual and behaviour QA.
 * Not shipped to the browser. Requires Chrome installed.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME =
  process.env.CHROME_PATH ||
  'C:/Program Files/Google/Chrome/Application/chrome.exe';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${url} -> ${response.status}`);
  return response.json();
}

class Page {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.console = [];
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
        return;
      }
      if (message.method) {
        if (message.method === 'Runtime.consoleAPICalled') {
          const args = message.params.args.map((arg) => arg.value ?? arg.description ?? '');
          this.console.push({ type: message.params.type, text: args.join(' ') });
        }
        if (message.method === 'Runtime.exceptionThrown') {
          this.console.push({
            type: 'exception',
            text: message.params.exceptionDetails.text,
          });
        }
        for (const listener of this.listeners.get(message.method) ?? []) {
          listener(message.params);
        }
      }
    };
  }

  send(method, params = {}) {
    this.id += 1;
    const id = this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout: ${method}`));
        }
      }, 20000);
    });
  }

  once(method, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const listener = (params) => {
        clearTimeout(timer);
        this.listeners.set(
          method,
          (this.listeners.get(method) ?? []).filter((item) => item !== listener),
        );
        resolve(params);
      };
      const timer = setTimeout(() => reject(new Error(`No event: ${method}`)), timeout);
      this.listeners.set(method, [...(this.listeners.get(method) ?? []), listener]);
    });
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text);
    }
    return result.result.value;
  }

  async goto(url, { width = 360, height = 800, theme = 'light', mobile = true } = {}) {
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
      screenWidth: width,
      screenHeight: height,
    });
    await this.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: theme }],
    });
    const loaded = this.once('Page.loadEventFired');
    await this.send('Page.navigate', { url });
    await loaded;
    await this.evaluate('document.fonts.ready.then(() => true)');
    await sleep(350);
  }

  async screenshot(file) {
    const metrics = await this.send('Page.getLayoutMetrics');
    const { width, height } = metrics.cssContentSize;
    const capture = await this.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: Math.ceil(width), height: Math.ceil(height), scale: 1 },
    });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(capture.data, 'base64'));
    return { width, height, bytes: fs.statSync(file).size };
  }
}

export async function withChrome(run) {
  const port = 9333;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'reperes-chrome-'));
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  try {
    let version = null;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try {
        version = await getJson(`http://127.0.0.1:${port}/json/version`);
        break;
      } catch {
        await sleep(250);
      }
    }
    if (!version) throw new Error('Chrome did not expose a debugging endpoint.');

    const target = await getJson(
      `http://127.0.0.1:${port}/json/new?${encodeURIComponent('about:blank')}`,
      { method: 'PUT' },
    );
    const pages = [];
    const connect = async (webSocketDebuggerUrl) => {
      const socket = new WebSocket(webSocketDebuggerUrl);
      await new Promise((resolve, reject) => {
        socket.onopen = resolve;
        socket.onerror = () => reject(new Error('CDP socket failed.'));
      });
      const page = new Page(socket);
      pages.push(page);
      return page;
    };
    const openPage = async () => {
      const extra = await getJson(
        `http://127.0.0.1:${port}/json/new?${encodeURIComponent('about:blank')}`,
        { method: 'PUT' },
      );
      return connect(extra.webSocketDebuggerUrl);
    };
    const page = await connect(target.webSocketDebuggerUrl);
    try {
      return await run(page, port, openPage);
    } finally {
      for (const item of pages) item.ws.close();
    }
  } finally {
    chrome.kill();
    await sleep(250);
    fs.rmSync(profile, { recursive: true, force: true });
  }
}
