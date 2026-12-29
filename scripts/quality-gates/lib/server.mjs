import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, '..', '..', '..');

/**
 * Pick an ephemeral free TCP port on 127.0.0.1.
 */
export async function getFreePort(host = '127.0.0.1') {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, host, () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

function killProcessTree(proc) {
  if (!proc || proc.killed || !proc.pid) return;
  if (process.platform === 'win32') {
    try {
      spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    } catch {
      try {
        proc.kill('SIGTERM');
      } catch {
        // Ignore already-exited errors.
      }
    }
    return;
  }

  try {
    process.kill(-proc.pid, 'SIGTERM');
  } catch {
    try {
      proc.kill('SIGTERM');
    } catch {
      // Ignore already-exited errors.
    }
  }
}

async function waitForServer(baseUrl, proc, getLogs, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;

  while (Date.now() < deadline) {
    if (proc.exitCode !== null) {
      throw new Error(
        `Next.js server exited prematurely with code ${proc.exitCode}.\n${getLogs()}`
      );
    }

    try {
      const res = await fetch(`${baseUrl}/`, {
        redirect: 'manual',
        signal: AbortSignal.timeout(3000),
      });
      if (res.status === 200) {
        return;
      }
      lastError = new Error(`GET / returned HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  throw new Error(
    `Timed out waiting for ${baseUrl}/ to return HTTP 200 after ${timeoutMs}ms. Last error: ${lastError?.message || 'unknown'}\n${getLogs()}`
  );
}

/**
 * Boot a local Next.js production server on an ephemeral 127.0.0.1 port,
 * wait for GET / to return HTTP 200, run `fn(baseUrl)`, and reliably tear down the process tree.
 */
export async function withProductionServer(fn, options = {}) {
  const rootDir = options.cwd || DEFAULT_ROOT;
  const host = options.host || '127.0.0.1';
  const timeoutMs = options.timeoutMs || 45000;
  const nextBin = path.join(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');
  const buildDir = path.join(rootDir, '.next');

  if (!fs.existsSync(nextBin)) {
    throw new Error(`Next.js binary not found at ${nextBin}`);
  }
  if (!fs.existsSync(buildDir)) {
    throw new Error(`Production build directory not found at ${buildDir}. Run "npm run build" first.`);
  }

  const port = options.port || (await getFreePort(host));
  const baseUrl = `http://${host}:${port}`;
  const logs = [];
  const pushLog = (chunk) => {
    const text = chunk.toString('utf8');
    logs.push(text);
    if (logs.length > 80) logs.shift();
  };

  const proc = spawn(process.execPath, [nextBin, 'start', '-H', host, '-p', String(port)], {
    cwd: rootDir,
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
    windowsHide: true,
  });

  proc.stdout?.on('data', pushLog);
  proc.stderr?.on('data', pushLog);

  const onSigInt = () => {
    killProcessTree(proc);
    process.exit(130);
  };
  const onSigTerm = () => {
    killProcessTree(proc);
    process.exit(143);
  };
  process.once('SIGINT', onSigInt);
  process.once('SIGTERM', onSigTerm);

  try {
    await waitForServer(baseUrl, proc, () => logs.join('').slice(-2000), timeoutMs);
    return await fn(baseUrl);
  } finally {
    process.off('SIGINT', onSigInt);
    process.off('SIGTERM', onSigTerm);
    killProcessTree(proc);
    if (process.platform !== 'win32' && proc.exitCode === null) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      if (proc.exitCode === null) {
        try {
          process.kill(-proc.pid, 'SIGKILL');
        } catch {
          try {
            proc.kill('SIGKILL');
          } catch {
            // Ignore.
          }
        }
      }
    }
  }
}
