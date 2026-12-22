import assert from 'node:assert';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../lunia-ai.js');
const cases = [
  ['/plano Crie um plano de aula sobre frações para o 6º ano, com objetivos, etapas, atividades e avaliação','plano'],
  ['/objetivos frações para o 6º ano','objetivos'],
  ['/sequência frações 6º ano','sequencia'],
  ['/atividade frações para o 6º ano','atividade'],
  ['/avaliação frações 6º ano','avaliacao'],
  ['/adaptar frações para o 6º ano','adaptar'],
];
for (const [prompt, cmd] of cases) {
  const cls = L.classifyPrompt(prompt);
  assert.equal(cls.kind, 'teacher', prompt);
  assert.equal(cls.teacher.command, cmd);
  assert.equal(cls.teacher.tema, 'Frações');
  assert.equal(cls.teacher.ano, '6º ano');
  const html = L.buildTeacherDocument(cls.teacher);
  assert.ok(html.includes('EF06MA07'), cmd+' BNCC');
  assert.ok(html.length > 500, cmd+' conteúdo');
}
assert.equal(L.parseTeacherCommand('/plano').tema, '');
const outro = L.parseTeacherCommand('/plano fotossíntese para o 7º ano');
assert.ok(L.buildTeacherDocument(outro).includes('conferir código na BNCC'));
assert.equal(L.classifyPrompt('crie um documento sobre a Lua').kind, 'create');
console.log('teacher-commands: 6 comandos OK');
