import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Pequeno verificador compartilhado: leitura, asserções e saída uniforme
// para as checagens feitas no mesmo seam do build.
export function createVerifier() {
  const failures = [];

  return {
    async read(file, root = process.cwd()) {
      try {
        return await readFile(file, 'utf8');
      } catch {
        failures.push(`arquivo ausente: ${path.relative(root, file)}`);
        return '';
      }
    },

    expect(source, label, needle) {
      if (!source.includes(needle)) {
        failures.push(`${label}: ausente ${needle}`);
      }
    },

    forbid(source, label, needle) {
      if (source.includes(needle)) {
        failures.push(`${label}: presente ${needle}`);
      }
    },

    check(condition, message) {
      if (!condition) {
        failures.push(message);
      }
    },

    finish(message) {
      if (failures.length > 0) {
        console.error(failures.map((failure) => `- ${failure}`).join('\n'));
        process.exit(1);
      }
      console.log(message);
    },
  };
}
