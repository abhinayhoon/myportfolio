import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../src/motion/pearStage.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const { PEAR_SCENES, computePearStageFrame, PEAR_RUNWAY_SVH } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputText).toString('base64')
);

test('10 contiguous scene intervals and valid navigation anchors', () => {
  assert.equal(PEAR_SCENES.length, 10);
  assert.equal(PEAR_SCENES[0].start, 0);
  assert.equal(PEAR_SCENES.at(-1).end, 1);
  for (let i = 0; i < PEAR_SCENES.length; i++) {
    const s = PEAR_SCENES[i];
    assert.ok(s.anchorFrac >= s.start && s.anchorFrac <= s.end);
    if (i) assert.equal(s.start, PEAR_SCENES[i - 1].end);
  }
  assert.equal(
    PEAR_SCENES.find((s) => s.aliases.includes('project-collection'))?.selector,
    '.collection .case-pair:first-child',
  );
  assert.equal(PEAR_SCENES.find((s) => s.id === 'about')?.surface, 'dark');
  assert.equal(PEAR_SCENES.find((s) => s.id === 'experience')?.surface, 'dark');
  assert.equal(PEAR_SCENES.find((s) => s.id === 'achievements')?.surface, 'dark');
});

test('all chapter destinations resolve to a scene, with contact opening finale', () => {
  for (const id of [
    'hero',
    'project-collection',
    'about',
    'experience',
    'achievements',
    'beyond',
    'skills',
    'contact',
  ]) {
    assert.ok(
      PEAR_SCENES.some((s) => s.id === id || s.aliases.includes(id)),
      `Missing chapter target: ${id}`,
    );
  }
  assert.equal(PEAR_SCENES.find((s) => s.aliases.includes('contact'))?.id, 'finale');
});

test('all sampled stopped positions are crisp with exactly one visible scene', () => {
  for (let i = 0; i <= 1000; i++) {
    const f = computePearStageFrame(i / 1000, 0, 1);
    assert.equal(f.results.filter((s) => s.visible).length, 1);
    assert.equal(f.best.op, 1);
    assert.equal(f.best.blurPx, 0);
    assert.equal(f.best.fgY, 0);
    assert.equal(f.best.fgScale, 1);
  }
});

test('motion is reversible, bounded and never has a blank frame', () => {
  for (let i = 0; i <= 1000; i++) {
    const a = computePearStageFrame(i / 1000, 25, 0);
    const b = computePearStageFrame(i / 1000, -25, 0);
    assert.equal(a.best.scene.id, b.best.scene.id);
    assert.ok(a.results.some((s) => s.op > 0));
    assert.ok(a.results.every((s) => Number.isFinite(s.blurPx) && s.blurPx >= 0));
  }
});

test('multi-item scenes retain more reading time than single scenes', () => {
  const length = (id) => {
    const s = PEAR_SCENES.find((x) => x.id === id);
    return (s.end - s.start) * PEAR_RUNWAY_SVH;
  };
  assert.ok(length('archive') > length('breach'));
  assert.ok(length('experience') > length('breach'));
  assert.ok(length('skills') > length('breach'));
  assert.ok(length('achievements') >= length('breach'));
});
