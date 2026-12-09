#!/usr/bin/env node
// Prints the versions inside an OpenCloud image, without starting a stack: opencloud, web and reva, and when the
// image was built. Used before an upgrade test to check that the image is the one to test, above all a locally built
// `opencloudeu/opencloud:dev`, which may be left over from an older build or another branch.
//
// Usage: node release-testing/upgrade/image-versions.mjs <image:tag>
//   e.g. node release-testing/upgrade/image-versions.mjs opencloudeu/opencloud:dev
//
// It only reads: `docker image inspect`, `docker run --rm … version`, and a copy of the binary out of a container
// that is created and removed again. It never pulls: an image that isn't there locally is reported as missing.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const image = process.argv[2];
if (!image || image === '-h' || image === '--help') {
  console.log('Usage: node release-testing/upgrade/image-versions.mjs <image:tag>');
  process.exit(image ? 0 : 1);
}

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

let created;
try {
  created = docker('image', 'inspect', '--format', '{{.Created}}', image);
} catch {
  console.log(`image:     ${image} — not found locally (build or pull it first)`);
  process.exit(1);
}

// `opencloud version` prints the version first, then fails to list the services without a running NATS: ignore that.
let version = '?';
try {
  docker('run', '--rm', '--entrypoint', 'opencloud', image, 'version');
} catch (e) {
  version = String(e.stdout ?? '');
}
const m = /^Version:\s*(\S+)/m.exec(version);
version = m ? m[1] : '?';

// reva: the Go build info in the binary lists every module with its version.
// web: the web assets are embedded in the binary, and web-runtime names its version ("OpenCloud Web UI 9.0.0").
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oc-image-'));
const bin = path.join(tmp, 'opencloud');
const container = docker('create', image);
let reva = '?', web = '?';
try {
  docker('cp', '-q', `${container}:/usr/bin/opencloud`, bin);
  const text = fs.readFileSync(bin).toString('latin1');
  reva = /\tgithub\.com\/opencloud-eu\/reva\/v\d+\t(v[^\s]+)/.exec(text)?.[1] ?? '?';
  web = /OpenCloud Web UI (\d+\.\d+\.\d+[^`"'\s]*)/.exec(text)?.[1] ?? '?';
} finally {
  docker('rm', '-f', container);
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(`image:     ${image}`);
console.log(`built:     ${created}`);
console.log(`opencloud: ${version}`);
console.log(`web:       ${web}`);
console.log(`reva:      ${reva}`);
