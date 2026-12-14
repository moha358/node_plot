import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, describe, it } from 'node:test';
import { initializeLocale, localize } from '../../src/locale';
import { createInitialPlotDocument, parsePlotDocument, serializePlotDocument } from '../../src/core/serializer';
import { applyCertaintyFromTags } from '../../src/core/graphEngine';
import { CERTAINTY_TAG_ALIASES } from '../../src/core/theme';
import { parseLineCaptureText } from '../../src/core/lineShelf';
import { isPovOfCharacter } from '../../src/core/plotAnalyzer';
import { generateMarkdownOutline } from '../../src/services/exportService';

describe('Node Plot localization', () => {
  afterEach(() => initializeLocale('ja'));

  it('selects Japanese by language and defaults to English elsewhere', () => {
    for (const code of ['ja', 'ja-JP', 'en-US', 'fr']) {
      initializeLocale(code);
      assert.equal(localize('Hi {0}', 'やあ {0}', '{1}'), code.startsWith('ja') ? 'やあ {1}' : 'Hi {1}');
    }
  });

  it('preserves saved titles, text and socket labels across languages', () => {
    for (const [from, to] of [['en', 'ja'], ['ja', 'en']]) {
      initializeLocale(from);
      const doc = createInitialPlotDocument();
      doc.nodes[0].sockets[0].label = '私の label {0}';
      const saved = serializePlotDocument(doc);
      const before = parsePlotDocument(saved);
      initializeLocale(to);
      assert.deepEqual(parsePlotDocument(saved), before);
      assert.notEqual(createInitialPlotDocument().title, doc.title);
    }
  });

  it('creates an English sample and exports an English outline', () => {
    initializeLocale('en');
    const doc = createInitialPlotDocument();
    assert.doesNotMatch(serializePlotDocument(doc), /[ぁ-龥]/);
    const md = generateMarkdownOutline(doc);
    assert.match(md, /## Setup and payoff checklist/);
    assert.doesNotMatch(md, /[ぁ-龥]/);
  });

  it('matches English POV names and accepts mixed dialogue formats', () => {
    const actor = { ...createInitialPlotDocument().nodes[0], title: 'Protagonist: Alex Lee' };
    assert.ok(isPovOfCharacter('POV: Alex Lee', actor));
    const lines = parseLineCaptureText('Alex Lee: "Wait." (quietly)\n“Why?”\nAlex Lee “Listen.”\nAlex Lee: Look!\nAlex Lee「はい」', [actor]);
    assert.deepEqual(lines.map(l => l.text), ['Wait.', 'Why?', 'Listen.', 'Look!', 'はい']);
    assert.ok(lines.every(l => l.speakerId === actor.id));
    assert.equal(lines[0].note, 'quietly');
  });

  it('maps English tags without removing unrelated tags', () => {
    const doc = createInitialPlotDocument();
    doc.nodes[0].tags = ['Final', 'character'];
    const result = applyCertaintyFromTags(doc, CERTAINTY_TAG_ALIASES, true);
    assert.equal(result.document.nodes[0].certainty, 'decided');
    assert.deepEqual(result.document.nodes[0].tags, ['character']);
  });

  it('provides both translations for all manifest keys', () => {
    const manifest = readFileSync('package.json', 'utf8');
    const keys = [...manifest.matchAll(/"%([^%"]+)%"/g)].map(m => m[1]).sort();
    assert.ok(keys.length > 0);
    for (const path of ['package.nls.json', 'package.nls.ja.json']) {
      assert.deepEqual(Object.keys(JSON.parse(readFileSync(path, 'utf8'))).sort(), keys);
    }
  });
});
