import { cpSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

try {
  mkdirSync(outDir, { recursive: true });

  const gameSrc = join(__dirname, 'game');
  const gameDest = join(outDir, 'game');
  if (existsSync(gameSrc)) {
    cpSync(gameSrc, gameDest, { recursive: true, force: true });
  }

  const screenshotsSrc = join(__dirname, 'screenshots');
  const screenshotsDest = join(outDir, 'screenshots');
  if (existsSync(screenshotsSrc)) {
    cpSync(screenshotsSrc, screenshotsDest, { recursive: true, force: true });
  }

  const dossierBytes = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: {
      max: 4,
      max_bytes: 262144,
    },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });

  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
