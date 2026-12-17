const statuses = new Set(['draft', 'review', 'approved', 'published', 'retired']);
const placeholderPattern = /\b(?:COURSE-101|Course 101|replace (?:with|this))\b/i;
const capstoneProhibitions = new Set([
  'no capstone is required',
  'no capstones are required',
  'capstones are prohibited',
]);

function hasUnsupportedCapstoneMention(value) {
  if (typeof value !== 'string') return false;
  // Only complete, explicitly allowed clauses qualify. A line break is whitespace,
  // not a clause boundary, so a wrapped "until ..." qualifier cannot escape review.
  return value.replace(/\s+/g, ' ').split(/[.;]/).some((clause) => {
    const normalised = clause.trim().toLowerCase();
    return /\bcapstones?\b/.test(normalised) && !capstoneProhibitions.has(normalised);
  });
}

function hasPlaceholderMetadata(course) {
  return ['courseCode', 'title', 'shortTitle', 'summary', 'description']
    .some((field) => placeholderPattern.test(course[field] || ''));
}

function isPublishedCourse(course) {
  return course.status === 'published' && course.isTemplate === false && validateCoursePolicy(course).length === 0;
}

function assessmentSummary(course) {
  const assessment = course.assessment;
  const parts = [
    `${assessment.knowledgeChecks} knowledge checks`,
    `${assessment.competencyChecks.length} independent competency checks`,
  ];
  if (assessment.finalAssessment) parts.push('a final assessment');
  return `${parts.join(', ')}. Each competency check uses separate evidence and can be reassessed on its own.`;
}

function courseStructuredData(course) {
  if (!isPublishedCourse(course)) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description,
    courseCode: course.courseCode,
    educationalLevel: course.level,
    inLanguage: course.locale,
    timeRequired: `PT${course.estimatedHours}H`,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Skunkworks Academy',
      url: 'https://skunkworksacademy.com/',
    },
    offers: {
      '@type': 'Offer',
      category: course.deliveryModes.join(', '),
      url: course.enrolmentUrl,
      availability: 'https://schema.org/OnlineOnly',
    },
  };
}

function validateCoursePolicy(course) {
  const errors = [];
  if (!statuses.has(course.status)) errors.push('status must be a supported course lifecycle state');
  if (typeof course.isTemplate !== 'boolean') errors.push('isTemplate must explicitly identify template content');
  if (course.isTemplate && course.status !== 'draft') errors.push('Template content must remain draft');
  if (['approved', 'published'].includes(course.status) && hasPlaceholderMetadata(course)) {
    errors.push('Placeholder course metadata cannot be approved or published');
  }
  if (course.assessment?.capstone !== false) errors.push('Capstones are prohibited: assessment.capstone must be false');
  function checkPublicText(label, value) {
    if (hasUnsupportedCapstoneMention(value)) errors.push(`${label} contains unsupported capstone wording`);
  }
  for (const field of ['courseCode', 'title', 'shortTitle', 'summary', 'description', 'level']) {
    checkPublicText(field, course[field]);
  }
  for (const field of ['audience', 'prerequisites', 'deliveryModes', 'outcomes']) {
    if (Array.isArray(course[field])) course[field].forEach((value, index) => checkPublicText(`${field}[${index}]`, value));
  }
  checkPublicText('credential.type', course.credential?.type);
  for (const field of ['publicContent', 'protectedContent', 'deliveryPlatform']) {
    checkPublicText(`accessPolicy.${field}`, course.accessPolicy?.[field]);
  }
  const modules = Array.isArray(course.modules) ? course.modules : [];
  const outcomes = Array.isArray(course.outcomes) ? course.outcomes : [];
  modules.forEach((module, index) => {
    checkPublicText(`modules[${index}].title`, module.title);
    checkPublicText(`modules[${index}].summary`, module.summary);
  });
  const checks = course.assessment?.competencyChecks;
  if (!Array.isArray(checks) || checks.length < 2) {
    errors.push('At least two independent competency checks are required');
    return errors;
  }
  const moduleIds = new Set(modules.map((module) => module.id));
  const checkIds = new Set();
  const coveredOutcomes = new Set();
  for (const check of checks) {
    if (!check || typeof check !== 'object' || Array.isArray(check)) {
      errors.push('Each competency check must be an object');
      continue;
    }
    if (typeof check.id !== 'string' || !check.id.trim() || checkIds.has(check.id)) errors.push('Competency check IDs must be unique, non-empty strings');
    checkIds.add(check.id);
    if (check.independent !== true) errors.push(`Competency check ${check.id} must be independent`);
    if (!moduleIds.has(check.moduleId)) errors.push(`Competency check ${check.id} refers to an unknown module`);
    if (typeof check.title !== 'string' || check.title.trim().length < 3) errors.push(`Competency check ${check.id} needs a title`);
    if (typeof check.evidence !== 'string' || check.evidence.trim().length < 20) errors.push(`Competency check ${check.id} needs a separate evidence description`);
    checkPublicText(`Competency check ${check.id} title`, check.title);
    checkPublicText(`Competency check ${check.id} evidence`, check.evidence);
    const numbers = check.outcomeNumbers;
    if (!Array.isArray(numbers) || numbers.length === 0 || new Set(numbers).size !== numbers.length) {
      errors.push(`Competency check ${check.id} needs unique outcome numbers`);
      continue;
    }
    for (const number of numbers) {
      if (!Number.isInteger(number) || number < 1 || number > outcomes.length) {
        errors.push(`Competency check ${check.id} refers to an unknown outcome`);
      } else coveredOutcomes.add(number);
    }
  }
  outcomes.forEach((_, index) => {
    if (!coveredOutcomes.has(index + 1)) errors.push(`Outcome ${index + 1} has no independent competency check`);
  });
  return errors;
}

module.exports = {isPublishedCourse, assessmentSummary, courseStructuredData, validateCoursePolicy};
