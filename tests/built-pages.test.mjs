import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import policy from '../src/utils/course-policy.js';

const course = JSON.parse(readFileSync(new URL('../course.config.json', import.meta.url), 'utf8'));
const page = (path = '') => readFileSync(new URL(`../build/${path}index.html`, import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
function textContent(html) {
  const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};
  return html.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#(\d+)|#x([a-f\d]+)|([a-z]+));/gi, (match, decimal, hex, name) => {
      if (decimal || hex) return String.fromCodePoint(parseInt(decimal || hex, decimal ? 10 : 16));
      return entities[name.toLowerCase()] ?? match;
    })
    .replace(/\s+/g, ' ');
}
const published = policy.isPublishedCourse(course);

test('built pages keep canonical navigation and preview section anchors', () => {
  for (const path of ['', 'enrol/', 'register/', 'login/']) {
    const html = page(path);
    assert.ok(/data-skunkworks-global-nav=(?:"v6"|v6)(?=[\s>])/.test(html), `Missing canonical navigation on /${path}`);
    assert.ok(!/<nav\b[^>]*class=(?:"[^"]*\bnavbar\b|navbar\b)/.test(html), `Duplicate local navbar on /${path}`);
  }
  for (const id of ['outcomes', 'curriculum', 'assessment', 'access', 'support']) {
    assert.ok(new RegExp(`\\bid=(?:"${id}"|${id})(?=[\\s>])`).test(page()), `Missing ${id} section`);
  }
});

test('built course offer and enrolment calls to action follow publication state', () => {
  const home = page();
  const enrol = page('enrol/');
  if (published) {
    assert.match(home, /Enrol now/);
    assert.match(home, /"@type":"Course"/);
    assert.match(enrol, /Continue to enrolment/);
    return;
  }
  assert.doesNotMatch(home, /Enrol now|"@type":"Course"|"@type":"Offer"/);
  assert.match(home, /not a published course offer/);
  assert.match(enrol, /Course enrolment unavailable/);
  assert.doesNotMatch(enrol, /Continue to enrolment|Submit the course enrolment request/);
  assert.ok(enrol.includes(`mailto:${course.supportEmail}`));
  assert.match(enrol, /Open Academy Portal/);
  assert.match(page('register/'), /Account creation does not grant access to this unpublished course/);
  for (const path of ['', 'enrol/', 'register/', 'login/']) {
    assert.ok(/<meta\b[^>]*name=(?:"robots"|robots)\s[^>]*content=(?:"noindex,follow"|noindex,follow)(?=[\s/>])/.test(page(path)), `Missing noindex on /${path}`);
  }
});

test('built assessment shows independent checks and no capstone requirement', () => {
  const home = page();
  const text = textContent(home);
  assert.doesNotMatch(home, /capstones?/i);
  if (!course.assessment.finalAssessment) assert.doesNotMatch(home, /a final assessment/);
  for (const check of course.assessment.competencyChecks) {
    assert.ok(text.includes(check.title.replace(/\s+/g, ' ')));
    assert.ok(text.includes(check.evidence.replace(/\s+/g, ' ')));
    assert.ok(text.includes(`and module ${check.moduleId}`));
  }
});
