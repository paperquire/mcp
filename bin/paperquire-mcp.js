#!/usr/bin/env node
// Starts the MCP server built into the PaperQuire desktop app.
//
// This package contains no rendering code. It finds the installed app and runs
// `paperquire mcp-server`, passing stdin/stdout straight through, so MCP clients
// can use `npx -y @paperquire/mcp`. Nothing may be written to stdout here: it
// carries the MCP protocol. Diagnostics go to stderr.
//
// The server speaks newline-delimited JSON-RPC. App versions up to 0.3.1 also
// print a startup log line on stdout, so only JSON lines are forwarded to
// stdout and anything else is moved to stderr.

'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DOWNLOAD = 'https://paperquire.com/downloads.html';

function isFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function onPath(name) {
  const exts = process.platform === 'win32' ? ['.cmd', '.exe', ''] : [''];
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    if (!dir) continue;
    for (const ext of exts) {
      const p = path.join(dir, name + ext);
      if (isFile(p)) return p;
    }
  }
  return null;
}

// Each candidate is [command, argsBeforeMcpServer].
function candidates() {
  const list = [];
  if (process.env.PAPERQUIRE_BIN) list.push([process.env.PAPERQUIRE_BIN, []]);

  const home = os.homedir();
  if (process.platform === 'darwin') {
    for (const apps of ['/Applications', path.join(home, 'Applications')]) {
      list.push([path.join(apps, 'PaperQuire.app/Contents/Resources/bin/paperquire'), []]);
    }
  } else if (process.platform === 'win32') {
    const roots = [
      process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs'),
      process.env.ProgramFiles,
    ].filter(Boolean);
    for (const root of roots) {
      list.push([path.join(root, 'PaperQuire', 'PaperQuire.exe'), ['--cli']]);
    }
  } else {
    list.push(['/opt/PaperQuire/paperquire', ['--cli']]);
  }

  const found = onPath('paperquire');
  if (found) list.push([found, []]);
  return list;
}

const match = candidates().find(([cmd]) => isFile(cmd));
if (!match) {
  process.stderr.write(
    'PaperQuire MCP: the PaperQuire desktop app was not found.\n' +
      `Install it from ${DOWNLOAD}` +
      (process.platform === 'darwin'
        ? ' or with: brew install --cask paperquire/paperquire/paperquire'
        : '') +
      '\nIf it is installed somewhere else, set PAPERQUIRE_BIN to its `paperquire` command.\n'
  );
  process.exit(1);
}

const [cmd, pre] = match;
const child = spawn(cmd, [...pre, 'mcp-server', ...process.argv.slice(2)], {
  stdio: ['inherit', 'pipe', 'inherit'],
  windowsHide: true,
});

let pending = '';
child.stdout.on('data', (chunk) => {
  pending += chunk.toString('utf8');
  let nl;
  while ((nl = pending.indexOf('\n')) >= 0) {
    const line = pending.slice(0, nl + 1);
    pending = pending.slice(nl + 1);
    (line.trimStart().startsWith('{') ? process.stdout : process.stderr).write(line);
  }
});
child.stdout.on('end', () => {
  if (pending) process.stdout.write(pending);
});

child.on('error', (err) => {
  process.stderr.write(`PaperQuire MCP: could not start ${cmd}: ${err.message}\n`);
  process.exit(1);
});

for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(sig, () => child.kill(sig));
}

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
