/**
 * First path segments served OUTSIDE the locale tree (2026-12-16).
 *
 * The middleware lets exactly these through untouched and rewrites every other bare path
 * into /en|/fa so an unknown URL reaches the branded, localized 404 instead of Next's
 * default page. `test/root-routes.test.ts` fails when a root-level route is missing here,
 * so adding a page outside `[locale]` without listing it cannot ship silently.
 *
 * Not listed on purpose: `/en|/fa` (answered by the locale rule before this one) and route
 * folders named like files (`insights.json`, …), which the extension rule already skips.
 */
export const ROOT_LEVEL: ReadonlySet<string> = new Set([
  'api',
  '_next',
  'admin',
  'work',
  'notes',
  'journey',
  'profile',
  'resume',
  'engineering',
  'open-source',
  'meet-majid',
]);
