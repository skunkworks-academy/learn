# GHES Administrator curriculum — review release

Four authored course definitions and seventeen public review routes are added alongside the reusable learning template. The root template keeps its own draft configuration. Each authored course has three modules, three independently mapped competency checks and a draft status. Estimated study time is 24 hours across the pathway; pilot timing is pending.

## Content boundary

Public source contains only overviews, outcomes, curriculum summaries, original concept diagrams and evidence descriptions. Full lesson bodies, fictional practice fixtures, formative feedback, competency scenarios and marking guidance are supplied in separate private learner and assessor archives. No private course pack is imported by the public bundle. Do not place either archive in `static/`, `protected-content/`, a public release or this public repository.

## Review routes

- `/pathways/ghes-administrator/`
- `/courses/ghes-platform-foundations/`
- `/courses/ghes-identity-governance/`
- `/courses/ghes-automation-integrations/`
- `/courses/ghes-operations-recovery/`

Each course links to three separate module preview routes with previous/next/overview navigation. They are noindex drafts without Course/Offer markup or active enrolment. The main Academy catalogue integration and canonical public course URLs are not activated by this change.

## Sources and version

The requested baseline is the [GitHub Enterprise Server 3.23 administrator documentation](https://docs.github.com/en/enterprise-server@3.23/admin). Sources are recorded per module in `src/data/ghes-admin.json`, reviewed 12 December 2026. The [release notes](https://docs.github.com/en/enterprise-server@3.23/admin/release-notes) exposed a release-candidate warning while calendar/download listings showed other availability signals. Recheck the actual supported GA patch before appliance work. Do not infer production eligibility from the documentation selector or a scheduled date.

## Shared shell

The compatibility loader intentionally skips `/courses/` to avoid mutating React-managed chrome. The config also installs the canonical navigation v11 runtime with its supported `data-skunkworks-react-safe` flag, plus the canonical Academy brand stylesheet. This preserves React layout while the canonical runtime owns the shared header and footer. Browser checks must verify no duplicate chrome and no hydration errors on initial and client-side navigation.

## Release gates still pending

- Subject-matter and instructional review of the actual private lessons and independent assessment tasks.
- Pilot timing and agreed attempt, completion and credential policies.
- Licensed isolated-appliance validation for optional live procedures; the core labs are offline simulations.
- Protected Portal storage, staff-only assessor access, course enrolment objects and tested entitlement enforcement.
- Catalogue route/canonical integration, then separate approval to publish learner availability.

No vendor partnership, certification, accreditation or production appliance validation is claimed. Learning these GHES administration skills does not by itself satisfy Microsoft specialization credential or customer-performance requirements.
