import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {parse} from 'parse5';
import policy from '../src/utils/course-policy.js';

const course = JSON.parse(readFileSync(new URL('../course.config.json', import.meta.url), 'utf8'));
const page = (path = '') => parse(readFileSync(new URL(`../build/${path}index.html`, import.meta.url), 'utf8'));
const normaliseText = (text) => text.replace(/\s+/g, ' ');
const attribute = (node, name) => node.attrs?.find((entry) => entry.name === name)?.value;

function elements(node) {
  return (node.childNodes ?? []).flatMap((child) => [
    ...(child.tagName ? [child] : []),
    ...elements(child),
  ]);
}

function textContent(node) {
  if (node.nodeName === '#text') return node.value;
  if (node.nodeName === '#comment' || ['script', 'style'].includes(node.tagName)) return '';
  return (node.childNodes ?? []).map(textContent).join('');
}

function structuredTypes(document) {
  function types(value) {
    if (!value || typeof value !== 'object') return [];
    return [...[value['@type'] ?? []].flat(), ...Object.values(value).flatMap(types)];
  }
  return elements(document)
    .filter((node) => node.tagName === 'script' && attribute(node, 'type') === 'application/ld+json')
    .flatMap((node) => types(JSON.parse((node.childNodes ?? []).map((child) => child.value ?? '').join(''))));
}

const published = policy.isPublishedCourse(course);

test('HTML parsing preserves escaped course text and handles comments and script end tags', () => {
  const document = parse('<p>Compare x &lt; y &amp; &quot;z&quot; &gt; 0.</p><!-- hidden --><script>hiddenScript()</script ><style>hiddenStyle{}</style ><p>Ready.</p>');
  const text = textContent(document);
  assert.ok(text.includes('Compare x < y & "z" > 0.'));
  assert.ok(text.includes('Ready.'));
  assert.doesNotMatch(text, /hidden/);
});

test('built pages keep canonical navigation and preview section anchors', () => {
  for (const path of ['', 'enrol/', 'register/', 'login/']) {
    const nodes = elements(page(path));
    assert.equal(nodes.filter((node) => node.tagName === 'script' && attribute(node, 'data-skunkworks-global-nav') === 'v6').length, 1, `Missing canonical navigation on /${path}`);
    assert.ok(!nodes.some((node) => node.tagName === 'nav' && (attribute(node, 'class') ?? '').split(/\s+/).includes('navbar')), `Duplicate local navbar on /${path}`);
  }
  const nodes = elements(page());
  for (const id of ['outcomes', 'curriculum', 'assessment', 'access', 'support']) {
    assert.ok(nodes.some((node) => attribute(node, 'id') === id), `Missing ${id} section`);
  }
});

test('built course offer and enrolment calls to action follow publication state', () => {
  const home = page();
  const enrol = page('enrol/');
  const homeText = textContent(home);
  const enrolText = textContent(enrol);
  const types = structuredTypes(home);
  if (published) {
    assert.match(homeText, /Enrol now/);
    assert.ok(types.includes('Course'));
    assert.match(enrolText, /Continue to enrolment/);
    return;
  }
  assert.doesNotMatch(homeText, /Enrol now/);
  assert.ok(!types.includes('Course') && !types.includes('Offer'));
  assert.match(homeText, /not a published course offer/);
  assert.match(enrolText, /Course enrolment unavailable/);
  assert.doesNotMatch(enrolText, /Continue to enrolment|Submit the course enrolment request/);
  assert.ok(elements(enrol).some((node) => node.tagName === 'a' && attribute(node, 'href') === `mailto:${course.supportEmail}`));
  assert.match(enrolText, /Open Academy Portal/);
  assert.match(textContent(page('register/')), /Account creation does not grant access to this unpublished course/);
  for (const path of ['', 'enrol/', 'register/', 'login/']) {
    const robots = elements(page(path)).filter((node) => node.tagName === 'meta' && attribute(node, 'name') === 'robots');
    assert.equal(robots.length, 1, `Expected one robots directive on /${path}`);
    assert.equal(attribute(robots[0], 'content'), 'noindex,follow', `Missing noindex on /${path}`);
  }
});

test('built assessment shows independent checks and no capstone requirement', () => {
  const text = normaliseText(textContent(page()));
  assert.doesNotMatch(text, /capstones?/i);
  if (!course.assessment.finalAssessment) assert.doesNotMatch(text, /a final assessment/);
  for (const check of course.assessment.competencyChecks) {
    assert.ok(text.includes(normaliseText(check.title)));
    assert.ok(text.includes(normaliseText(check.evidence)));
    assert.ok(text.includes(`and module ${check.moduleId}`));
  }
});
