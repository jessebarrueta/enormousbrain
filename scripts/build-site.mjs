import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPublications } from './build-publications.mjs';
import { addPublicAnalytics } from './build-public-analytics.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');

// The recovered production source is already browser-ready. Copy it without
// bundling it again, including the shared studio script and all nested assets.
const directories = [
  '.well-known', 'cha-ching', 'css', 'downloads', 'faces',
  'games', 'img', 'janine', 'js', 'privacy', 'resources', 'svgs',
];
const files = [
  '404.html', 'FaceTracker.css', 'LICENSE.txt', 'face-tracker.js',
  'favicon.ico', 'icon.png', 'icon.svg', 'index.html', 'robots.txt',
  'sitemap.xml', 'site.webmanifest',
];

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const path of [...directories, ...files]) {
  cpSync(join(root, path), join(output, path), {
    recursive: true,
    filter: (source) => basename(source) !== '.gitkeep',
  });
}

buildPublications(root, output);
// Companion listening lab is a static, locally rendered Organism experiment.
cpSync(join(root, 'publications/artificial-prosody/listen'), join(output, 'publications/artificial-prosody/listen'), {recursive:true});
addPublicAnalytics(output);

function countFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).reduce(
    (count, entry) => count + (entry.isDirectory()
      ? countFiles(join(directory, entry.name)) : 1), 0,
  );
}
console.log(`Built ${countFiles(output)} static website files in dist/`);
