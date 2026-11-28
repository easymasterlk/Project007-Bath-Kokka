import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const workspacePackages = [
  ['apps/mobile', '@bath-kokka/mobile', ['start', 'lint', 'typecheck']],
  ['apps/web', '@bath-kokka/web', ['dev', 'build', 'lint', 'typecheck']],
  ['apps/api', '@bath-kokka/api', ['dev', 'db:migrate:local', 'lint', 'typecheck']],
  ['packages/shared-types', '@bath-kokka/shared-types', ['typecheck']],
  ['packages/validation', '@bath-kokka/validation', ['typecheck']],
  ['packages/api-client', '@bath-kokka/api-client', ['typecheck']]
];

const errors = [];
for (const [directory, expectedName, requiredScripts] of workspacePackages) {
  const manifestPath = join(directory, 'package.json');
  if (!existsSync(manifestPath)) {
    errors.push(`${manifestPath} is missing; add the official starter template first.`);
    continue;
  }
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch {
    errors.push(`${manifestPath} is not valid JSON.`);
    continue;
  }
  if (manifest.name !== expectedName) {
    errors.push(`${manifestPath} must be named ${expectedName}.`);
  }
  for (const script of requiredScripts) {
    if (!manifest.scripts?.[script]) {
      errors.push(`${manifestPath} needs a working ${script} script.`);
    }
  }
}

if (errors.length) {
  console.error('Scaffold is incomplete:\n' + errors.map((error) => `- ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log('Workspace manifests and required scripts are present.');
}
