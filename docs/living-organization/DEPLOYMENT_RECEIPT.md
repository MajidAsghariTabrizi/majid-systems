# Living Organization — production release

The user explicitly approved production deployment in this chat on 28 November 2026. The approved homepage is now live:

- https://quantiviq.xyz/en
- https://quantiviq.xyz/fa

## Release identity

| Item | Value |
| --- | --- |
| Approved preview commit | `a572db607c81a6c56ea92d69b0784e27c8c9f21b` |
| Deployed application commit | `e2eb66e3aab37117dacfdfb025b2a6921bc95e8e` |
| Previous production commit | `a1f7fcb3a4905e250a8320700ff8d2a0298b5f28` |
| New build ID | `fLOnkL9XS2qj_caox3wYR` |
| Previous build ID | `Hwj-sazPOSgHsdTYSmBbZ` |
| Service | `majid-systems`: active |

The approved single commit was cherry-picked onto the actual production base, excluding two unrelated unpublished documentation commits. The resulting application, artwork, report and script payload was verified identical with `git diff --exit-code` before release. The release was pushed normally to `origin/main` and `release/living-organization-20261128`; no force push was used.

## Deployment and verification

The existing exact-SHA prepare/activate helper built in an isolated directory, activated the new build and preserved 265 previous immutable static files for already-open clients. Its nine origin health checks passed. Postflight inspection confirmed the target SHA, new build ID, active service, unchanged environment/nginx/service-unit hashes and preserved pre-existing server lockfile edits.

The first isolated build was killed by the kernel because this host has approximately 1 GiB RAM and no swap. A root-only, temporary 2 GiB swap file was created inside this release's private directory; the build then succeeded. After activation, available RAM was checked, that exact swap file was deactivated and removed, and no swap remained. No persistent swap configuration was added.

Read-only public HTTPS checks passed for **13 routes and 25 static assets**, including both homepages, Explore, Solutions, Mind, Meet Majid, Peyvand, sitemap and robots. Both homepage canonical URLs and document directions were correct. All responsive tree assets and discovered new homepage JavaScript/CSS resources returned 200.

A real-browser mobile smoke check on production confirmed:

- Persian menu opens and closes with Escape.
- Full simulator loads with four scenarios and closes with Escape.
- Focus returns to its trigger and homepage scrolling is restored.
- Original hero image loads, RTL is present and there is no horizontal overflow.
- Language switching reaches the English homepage with the new headline.
- No browser console errors or warnings were observed.

No contact or chat submission was made. The temporary local approval preview was closed after the live site was verified.

## Retained recovery point

The activation receipt and previous build are retained on the server:

`/opt/quantiviq-releases/e2eb66e3aab37117dacfdfb025b2a6921bc95e8e/activation.json`

`/opt/quantiviq-releases/e2eb66e3aab37117dacfdfb025b2a6921bc95e8e/previous-a1f7fcb3a490-Hwj-sazPOSgHsdTYSmBbZ`

The backup contains the previous `.next`, lockfile and baseline receipt. Follow the recorded baseline and the rollback instructions in the implementation report if recovery is required. The helper has automatic rollback for failed activation and no standalone rollback flag.

This receipt is a documentation-only follow-up; the deployed application remains pinned to the release SHA above.
