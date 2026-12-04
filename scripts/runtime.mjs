import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

// Docker é o runtime principal da Live 03. Podman continua aceito como
// fallback para quem já tinha o laboratório antigo.
export function containerEngine() {
  if (process.env.CONTAINER_CMD) return process.env.CONTAINER_CMD;

  const home = process.env.HOME ?? '';
  const candidates = [
    'docker',
    path.join(home, '.docker/bin/docker'),
    'podman',
  ].filter((candidate) => candidate && (candidate === 'docker' || candidate === 'podman' || existsSync(candidate)));

  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ['--version'], { stdio: 'ignore' });
      return candidate;
    } catch {
      // tenta o próximo runtime
    }
  }

  throw new Error(
    'Docker não encontrado. Instale o Docker Desktop ou defina CONTAINER_CMD.',
  );
}

export function composeArgs() {
  return [containerEngine(), ['compose']];
}
