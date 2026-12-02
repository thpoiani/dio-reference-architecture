// Verificação manual/agendada dos links externos dos CTAs.
// Não faz parte de `npm test`: depende da rede e do site da DIO.
// Rode com `npm run verify:cursos` (ou agende semanalmente no CI).
import { dioCourses } from '../src/data/dioCourses.js';

const entries = Object.entries(dioCourses);
const failures = [];
let checked = 0;

for (const [id, course] of entries) {
  try {
    const response = await fetch(course.href, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'dio-reference-architecture-link-check/1.0' },
    });
    await response.body?.cancel();
    checked += 1;

    if (response.status !== 200) {
      failures.push(`${id}: HTTP ${response.status} ${course.href}`);
    }
  } catch (error) {
    const reason =
      error.name === 'TimeoutError' || error.name === 'AbortError'
        ? 'timeout'
        : error.message;
    failures.push(`${id}: ${reason} ${course.href}`);
  }
}

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log(`Cursos DIO verificados: ${checked} links responderam 200.`);
