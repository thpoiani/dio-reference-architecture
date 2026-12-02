import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Pequeno verificador compartilhado: leitura, asserções e saída uniforme
// para as checagens feitas no mesmo seam do build.
export function createVerifier() {
  const failures = [];

  const forms = (needle) => {
    const uEsc = needle.replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
    const xEsc = needle.replace(/[\u0080-\u00ff]/g, (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`);
    return [...new Set([needle, uEsc, xEsc])];
  };

  return {
    async read(file, root = process.cwd()) {
      try {
        return await readFile(file, 'utf8');
      } catch {
        failures.push(`arquivo ausente: ${path.relative(root, file)}`);
        return '';
      }
    },

    async readBuiltAsset(dir, needles, label, root = process.cwd()) {
      const { readdir } = await import('node:fs/promises');
      try {
        const files = (await readdir(dir)).filter((file) => file.endsWith('.js'));
        for (const file of files) {
          const content = await readFile(path.join(dir, file), 'utf8');
          if (needles.every((needle) => forms(needle).some((form) => content.includes(form)))) return content;
        }
        failures.push(`${label}: artefato buildado sem ${needles.join(', ')}`);
      } catch {
        failures.push(`${label}: diretório ausente ${path.relative(root, dir)}`);
      }
      return '';
    },

    expect(source, label, needle) {
      if (!forms(needle).some((form) => source.includes(form))) {
        failures.push(`${label}: ausente ${needle}`);
      }
    },

    // Asserções de conteúdo precisam ficar dentro de <article>; navegação e
    // sidebar não podem fazer uma decisão de conteúdo passar.
    expectInArticle(source, label, needle) {
      const start = source.indexOf('<article');
      const end = source.indexOf('</article>');
      const scoped =
        start >= 0 && end > start ? source.slice(start, end + '</article>'.length) : '';
      if (!forms(needle).some((form) => scoped.includes(form))) {
        failures.push(`${label}: ausente no artigo ${needle}`);
      }
    },

    // As proibições avaliam o conteúdo da página, não navegação/sidebar:
    // títulos de ADRs no menu não são decisão tomada pelo documento atual.
    forbid(source, label, needle) {
      const start = source.indexOf('<article');
      const end = source.indexOf('</article>');
      const scoped =
        start >= 0 && end > start ? source.slice(start, end + '</article>'.length) : source;
      if (scoped.includes(needle)) {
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
