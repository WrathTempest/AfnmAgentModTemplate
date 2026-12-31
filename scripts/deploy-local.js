const fs = require('fs');
const path = require('path');
const { packageJson } = require('./mod-package');

const DEFAULT_GAME_DIR =
  'D:\\Steam\\steamapps\\common\\Ascend From Nine Mountains';

function fail(message) {
  console.error(message);
  process.exit(1);
}

function main() {
  const gameDir = path.resolve(process.env.AFNM_GAME_DIR || DEFAULT_GAME_DIR);
  const executablePath = path.join(gameDir, 'Ascend from Nine Mountains.exe');
  const modsDir = path.join(gameDir, 'mods');
  const zipPath = path.resolve(
    __dirname,
    '..',
    'builds',
    `${packageJson.name}.zip`,
  );
  const destinationPath = path.join(modsDir, path.basename(zipPath));

  if (!fs.existsSync(executablePath)) {
    fail(`AFNM executable not found: ${executablePath}`);
  }

  if (!fs.existsSync(zipPath)) {
    fail(`Built mod ZIP not found: ${zipPath}`);
  }

  fs.mkdirSync(modsDir, { recursive: true });
  fs.copyFileSync(zipPath, destinationPath);
  console.log(`Copied ${path.basename(zipPath)} to ${destinationPath}`);
}

main();
