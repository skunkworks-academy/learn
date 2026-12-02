import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import policy from '../src/utils/course-policy.js';

const repositoryCourse = JSON.parse(readFileSync(new URL('../course.config.json', import.meta.url), 'utf8'));
const template = {
  isTemplate: true,
  status: 'draft',
  courseCode: 'COURSE-101',
  title: 'Replace with a reviewed course title',
  shortTitle: 'Course 101',
  summary: 'Replace this summary with reviewed course metadata.',
  description: 'Replace this description with reviewed course metadata before publication.',
  level: 'Foundation',
  locale: 'en-ZA',
  estimatedHours: 12,
  deliveryModes: ['Self-paced'],
  enrolmentUrl: 'https://example.test/enrol/',
  outcomes: ['Explain a concept', 'Complete a task', 'Capture evidence', 'Evaluate a scenario'],
  modules: [{id: '01', title: 'Practice', summary: 'Independent practice and outcome checks.'}],
  assessment: {
    capstone: false,
    finalAssessment: false,
    knowledgeChecks: 6,
    competencyChecks: [1, 2, 3, 4].map((number) => ({
      id: `check-${number}`,
      title: `Independent check ${number}`,
      moduleId: '01',
      outcomeNumbers: [number],
      independent: true,
      evidence: `A separate evidence record for standalone check ${number}.`,
    })),
  },
};
const copy = () => structuredClone(template);
const errors = (course) => policy.validateCoursePolicy(course).join('\n');
function publishedFixture() {
  return {
    ...copy(),
    isTemplate: false,
    status: 'published',
    courseCode: 'TEST-201',
    title: 'Reviewed course fixture for tests',
    shortTitle: 'Reviewed fixture',
    summary: 'A test-only fixture with metadata that has been adapted for publication checks.',
    description: 'A test-only description used to verify publication behaviour without changing the real course or asserting approval.',
  };
}

test('the editable repository configuration satisfies assessment and lifecycle policy', () => {
  assert.deepEqual(policy.validateCoursePolicy(repositoryCourse), []);
});

test('a draft template has separate checks and does not publish an offer', () => {
  assert.equal(template.status, 'draft');
  assert.equal(template.isTemplate, true);
  assert.equal(template.assessment.capstone, false);
  assert.equal(template.assessment.finalAssessment, false);
  assert.equal(template.assessment.competencyChecks.length, 4);
  assert.deepEqual(policy.validateCoursePolicy(template), []);
  assert.equal(policy.courseStructuredData(template), null);
  assert.doesNotMatch(policy.assessmentSummary(template), /capstone|final assessment/i);
});

test('an enabled capstone cannot pass validation or become a published offer', () => {
  const course = publishedFixture();
  course.assessment.capstone = true;
  assert.match(errors(course), /assessment.capstone must be false/);
  assert.equal(policy.isPublishedCourse(course), false);
  assert.equal(policy.courseStructuredData(course), null);
});

test('active capstone wording in modules and check instructions is rejected', () => {
  for (const mutate of [
    (course) => { course.modules[0].title = 'Applied Capstone'; },
    (course) => { course.modules[0].summary = 'Submit capstones before continuing to the next module.'; },
    (course) => { course.assessment.competencyChecks[0].evidence = 'Submit the final capstone project as the required evidence.'; },
  ]) {
    const course = copy();
    mutate(course);
    assert.match(errors(course), /capstone/i);
  }
});

test('capstone requirements in learner-facing metadata and outcomes prevent publication', () => {
  for (const mutate of [
    (course) => { course.title = 'Capstone project course'; },
    (course) => { course.shortTitle = 'Capstone project'; },
    (course) => { course.summary = 'Build and submit a capstone project to finish the course.'; },
    (course) => { course.description = 'Learners must complete a capstone project before they can finish this course.'; },
    (course) => { course.outcomes[0] = 'Build and submit a capstone project'; },
    (course) => { course.audience = ['Learners completing a capstone project']; },
    (course) => { course.prerequisites = ['Submit your capstone before starting']; },
    (course) => { course.credential = {type: 'Capstone completion certificate'}; },
    (course) => { course.accessPolicy = {publicContent: 'A capstone project is required for access'}; },
  ]) {
    const course = publishedFixture();
    mutate(course);
    assert.match(errors(course), /unsupported capstone wording/);
    assert.equal(policy.isPublishedCourse(course), false);
    assert.equal(policy.courseStructuredData(course), null);
  }
});

test('complete explicit prohibitions are valid in metadata, modules and check evidence', () => {
  for (const prohibition of ['No capstone is required', 'No capstones are required', 'Capstones are prohibited']) {
    const course = publishedFixture();
    course.summary = `${prohibition}; learners complete independent competency checks.`;
    course.description = `${prohibition}. Learners provide separate evidence for each outcome and receive individual feedback.`;
    course.outcomes[0] = `${prohibition}; explain the supplied concept independently.`;
    course.modules[0].summary = `${prohibition}; practise each outcome separately.`;
    course.assessment.competencyChecks[0].evidence = `${prohibition}; submit a standalone explanation of the supplied concept.`;
    assert.deepEqual(policy.validateCoursePolicy(course), []);
    assert.equal(policy.isPublishedCourse(course), true);
  }
});

test('conditional, unknown and mixed capstone clauses remain rejected', () => {
  for (const wording of [
    'No capstone is required until week 12.',
    'No capstone is required\nuntil week 12.',
    'No capstone is required, unless the tutor requests one.',
    'No capstone is required (until week 12).',
    'No capstone is required — until week 12.',
    'No capstone is required; submit a capstone project.',
    'No capstone is required. Submit a capstone project.',
    'Capstones may not be required.',
  ]) {
    const course = publishedFixture();
    course.assessment.competencyChecks[0].evidence = wording;
    assert.match(errors(course), /unsupported capstone wording/, wording);
    assert.equal(policy.isPublishedCourse(course), false, wording);
  }
});

test('missing coverage and invalid or duplicated outcome mappings fail', () => {
  const missing = copy();
  missing.assessment.competencyChecks.pop();
  assert.match(errors(missing), /Outcome 4 has no independent competency check/);
  const duplicate = copy();
  duplicate.assessment.competencyChecks[0].outcomeNumbers = [1, 1];
  assert.match(errors(duplicate), /unique outcome numbers/);
  const invalid = copy();
  invalid.assessment.competencyChecks[0].outcomeNumbers = [0, 99];
  invalid.assessment.competencyChecks[0].moduleId = 'missing';
  assert.match(errors(invalid), /unknown outcome/);
  assert.match(errors(invalid), /unknown module/);
});

test('checks require unique identities, independent work and separate evidence', () => {
  const course = copy();
  course.assessment.competencyChecks[1].id = course.assessment.competencyChecks[0].id;
  course.assessment.competencyChecks[0].independent = false;
  course.assessment.competencyChecks[0].evidence = '';
  assert.match(errors(course), /IDs must be unique/);
  assert.match(errors(course), /must be independent/);
  assert.match(errors(course), /separate evidence description/);
  const combined = copy();
  combined.assessment.competencyChecks = [{...combined.assessment.competencyChecks[0], outcomeNumbers: [1, 2, 3, 4]}];
  assert.match(errors(combined), /At least two independent competency checks/);
});

test('template content cannot be moved to review, approved or published status', () => {
  for (const status of ['review', 'approved', 'published']) {
    const course = {...copy(), status};
    assert.match(errors(course), /Template content must remain draft/);
    assert.equal(policy.isPublishedCourse(course), false);
    assert.equal(policy.courseStructuredData(course), null);
  }
});

test('switching off the template flag does not publish placeholder metadata', () => {
  const course = {...copy(), isTemplate: false, status: 'published'};
  assert.match(errors(course), /Placeholder course metadata cannot be approved or published/);
  assert.equal(policy.isPublishedCourse(course), false);
  assert.equal(policy.courseStructuredData(course), null);
});

test('only an adapted published course produces Course/Offer data', () => {
  const course = publishedFixture();
  assert.deepEqual(policy.validateCoursePolicy(course), []);
  assert.equal(policy.isPublishedCourse(course), true);
  assert.equal(policy.courseStructuredData(course)['@type'], 'Course');
  assert.equal(policy.courseStructuredData(course).offers.url, course.enrolmentUrl);
  for (const status of ['draft', 'review', 'approved', 'retired']) {
    assert.equal(policy.courseStructuredData({...course, status}), null);
  }
});

test('the public assessment summary respects finalAssessment', () => {
  const course = copy();
  assert.doesNotMatch(policy.assessmentSummary(course), /a final assessment/);
  course.assessment.finalAssessment = true;
  assert.match(policy.assessmentSummary(course), /a final assessment/);
});
