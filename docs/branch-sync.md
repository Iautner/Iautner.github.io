# Branch synchronization report

## Branch comparison

- `origin/dev` tip: `643d9f81413b9ff1aa8167bfd4d183455940c0b5` (`Comprehensive cleanup and optimization: streamlined CSS, optimized JS, improved performance`).
- `origin/main` tip: `27ef233b02951cc51765bbce0a17f797d2abdfdc` (`Remove unused interests data and related HTML include`).
- Merge base: `643d9f81413b9ff1aa8167bfd4d183455940c0b5`.
- `main` is 45 commits ahead of `dev`; `dev` is 0 commits ahead of `main`.
- The 45 main-only commits include 23 automated `Deploy dev -> beta` commits. The remaining source tree difference is 18 paths.

## Source changes synchronized

The review branch is based on `origin/dev`. It carries the source-only changes from `main`: the Threads link and icon updates, current footer and profile content, removal of the unused interests section, site metadata and icons, manifest edits for audit, the bundle output ignore rule, and README updates. These are isolated in the synchronization change before the foundation work.

The generated 20-path `main/beta` tree was deliberately excluded. The current workflow builds the Jekyll source from `dev` and copies that generated output into `main/beta`; copying that output into `dev` would make it source input and risk generating a nested `/beta/beta` deployment on the next run.

## Deployment and domain state

`CNAME` is `lautner.co` on both branches. `_config.yml` is also identical between the branch tips, and `.github/workflows/deploy-dev-to-beta.yml` is unchanged by the sync. The workflow still triggers from `dev` or manual dispatch, builds the Jekyll root, then updates `main/beta`.

The review branch was created from `origin/dev` without resetting or force-pushing either remote branch. It is intended for review against `dev`; the production branch and generated beta output remain untouched.
