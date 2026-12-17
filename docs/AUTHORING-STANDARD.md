# Learning-content authoring standard

## Start with measurable outcomes

Each course must define what a learner can demonstrate after completion. Use observable verbs such as configure, analyse, troubleshoot, design, implement, validate and defend. Avoid outcomes that only state understand, know or become familiar with.

## Course structure

Every course should include:

1. orientation and learner expectations
2. prerequisite verification
3. concept explanation
4. guided demonstration
5. hands-on practice
6. formative knowledge checks
7. separate competency checks with outcome-specific evidence and reassessment
8. completion criteria and next-step guidance

## Module standard

Each module should document:

- purpose and measurable objectives
- estimated duration
- required tools, accounts and lab resources
- lesson sequence
- guided practice
- assessment evidence
- remediation and extension options
- references and attribution

## Assessment alignment

Every assessment item must map to a published outcome. Define the pass mark, attempt policy, feedback method, evidence requirements and handling of reassessment. Never expose answer keys or live assessment banks in the public repository.

Capstones are prohibited. Use independent practice and competency checks, each with its own starting material, evidence, feedback and reassessment. A learner must not have to finish another check or build a cumulative project to attempt one. A final knowledge assessment may be used when approved; it must not become a cumulative project under a different name.

The `assessment.competencyChecks` array contains public scaffolding, not completed assessment content. Provide at least two separate checks. Each check references an existing `moduleId` and one or more `outcomeNumbers` (one-based positions in `outcomes`). Every outcome must be covered. Set `independent` to `true`, describe the separate evidence, and keep tasks, answers and marking rubrics in the protected delivery platform. Subject-matter and instructional reviewers must verify the independence in the actual protected activities; configuration validation alone cannot establish it.

Keep `assessment.capstone` set to `false`. The field remains as an explicit compatibility and validation guard. The template uses `finalAssessment: false`; the public description must respect that setting.

### Wording checked automatically

The policy checks learner-facing course metadata, audience, prerequisites, outcomes, access and credential text, module titles/summaries, and competency-check titles/evidence. It rejects capstone mentions except these complete prohibition clauses: `No capstone is required`, `No capstones are required`, or `Capstones are prohibited`. Case and whitespace are normalised; a clause must end at a full stop, semicolon or the end of its field. A newline alone does not end a clause. Qualifiers such as `until week 12`, comma continuations and any other wording containing a capstone mention require correction or review. For example, `No capstone is required; submit a standalone explanation.` is accepted, while `No capstone is required; submit a capstone project.` is rejected.

This is a narrow wording rule, not natural-language interpretation or approval of the learning design. Reviewers must still check that the actual activities do not introduce a cumulative project under another name.

## Technical accuracy

Commands, product behaviour, licensing statements and certification references must be verified against authoritative vendor documentation. Record the relevant product version and review date where procedures may change.

## Accessibility

- Use semantic headings in order.
- Provide descriptive link text.
- Add meaningful alternative text to instructional images.
- Do not communicate meaning through colour alone.
- Ensure keyboard access and visible focus.
- Provide captions or transcripts for video and audio.
- Avoid screenshots as the only source of essential text.

## Language and inclusion

Use direct, professional language suited to the stated learner level. Expand acronyms on first use, avoid unnecessary idioms and provide regional context where it affects implementation.

## Intellectual property

Only include original, licensed or properly attributed material. Vendor diagrams, exam content, manuals and screenshots may have separate restrictions. Record sources and approvals before publication.

## Lifecycle

Use the `status` field in `course.config.json`:

- `draft`: active authoring
- `review`: subject-matter and instructional review
- `approved`: cleared for release
- `published`: available to learners
- `retired`: no longer offered; preserve redirect and archival records

Keep `isTemplate: true` and `status: draft` while this repository contains example content. Template and unpublished pages must not advertise course enrolment, credentials or a structured-data course offer. Replace placeholder metadata and set `isTemplate: false` only for a real course, then follow the publishing checklist before changing status to `published`.
