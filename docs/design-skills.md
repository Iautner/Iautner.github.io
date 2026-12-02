# Design skills for Lautner.co

The skill library travels with the Jekyll source. Check out the PR or dev after merge. Open Codex in the repository root, use the skills menu, or explicitly ask it to read one of the files below. A managed session may list only its platform-provided skills. Reading the file by path works in either environment. No setup hook, npm install, or network connection is needed to read these copies.

| Invocation in Codex | Responsibility | Source revision and installed material |
| --- | --- | --- |
| `$lautner-design` | Product truth, identity, architecture, and the approved brief | Original project skill, versioned by this repository |
| `$design-taste-frontend` | Explore page compositions and choose how real assets support them | [Taste](https://github.com/Leonxlnx/taste-skill/tree/73adb37611dbaf84d996d01131ab90f711947383/skills/taste-skill), official archive tag `archive/taste-skill-v1.9`, complete text bundle and MIT license |
| `$anti-ui-slop` | Find generic decoration, interchangeable layouts, and unclear states | [Uizze 1.4.0](https://github.com/uizze/uizze/tree/63e3b0903250dcbefbd13dbcd212afadafc52850/skills/anti-ui-slop), complete bundle with manifest, checksums, Apache license and third-party notices |
| `$impeccable` | Critique hierarchy, readability, and the visitor's path through a page | [Impeccable Codex distribution](https://github.com/pbakaus/impeccable/tree/02e21cb4d3db144f5c31a3bc629b1be3f4ec5dff/.agents/skills), standalone critique with its frontend-design context and seven references. The local entry renames the skill and points to the bundled context and approved brief. Apache 2.0 and NOTICE.md accompany it |
| `$emil-design-eng` | Review states, input feedback, interruption, and reduced motion | [Emil](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/emil-design-eng), one MIT skill. Its choreography text is bundled as a reference with two adjusted paths |
| `$web-design-guidelines` | Check accessibility, navigation, layout, and frontend usability | [Vercel 1.1.0](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines), complete text bundle. The repository README declares MIT. The checklist's [upstream MIT notice](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/LICENSE) accompanies the copy |

The directory under `.agents/skills/` matches each invocation without its dollar sign. Read its `SKILL.md`. Read linked references as the task requires. Apply Lautner Design first. Choose Taste for alternatives, Anti UI Slop or Impeccable for a rendered critique, Emil for a particular interaction, and Vercel for usability checks. Resolve conflicts in favor of explicit project requirements, accessibility, usability, performance, and maintainability.

## Installation and review record

Each package was copied from an immutable Git checkout. Only the named skill and its supporting files were selected. The current upstream READMEs describe `npx skills add` for Taste, Emil, and Vercel, `npx skills@latest add uizze/uizze` for Uizze, and `npx impeccable install` or manual Codex copies for Impeccable. These commands identify the upstream distribution methods. The vendored copies use the pins above. New checkouts do not need to run any installer.

- **Taste**. The latest edition inspected at `952435f` includes a stop hook, browser scripts, and a large asset library. The pinned archive supplies a self-contained Markdown skill with its original references and agent metadata. Treat examples involving component registries as reference material.
- **Impeccable**. The latest edition inspected at `4832897` offers a binary launcher, hooks, a catalog and telemetry. The earlier official standalone skill meets the critique requirement with local text. Its own context protocol can use the existing project brief.
- **Anti UI Slop**. Its optional scripts read local source files or a screenshot receipt and print findings. The receipt helper reads the paths listed in that receipt, so use only receipts you created. Upstream checksums verified successfully. Use local screenshots as evidence. Hosted screen libraries, external materials and MCP are outside the installed workflow.
- **Emil and Vercel**. Both are instructions and examples. The checked-in Vercel reference matches its declared SHA-256 at the pinned revision. Guidance about colors, motion, copy style, and frameworks is subordinate to this project brief.
- The official Uizze and Impeccable website hosts were blocked by the active restricted network. Both publishers identify their sites and installation instructions in their official GitHub READMEs. Their Git distributions were reachable. The setup uses HTTPS access to github.com for future source updates. No broader policy change is required.

## Updating safely

1. In a temporary directory outside skill discovery paths, clone the official repository above and inspect the new full commit ID. Compare the named skill, all references, agent metadata, scripts, licenses, notices, and upstream install instructions with the previous pin.
2. Check symlinks, executable files, activation hooks, network destinations, telemetry, credentials, and file writes before copying. Preserve copyright and modification notices. Keep review material readable offline. A new dependency or hosted service is a separate owner decision.
3. Replace only the relevant directory. Preserve the documented path adjustments. Record the new full SHA, source path, and any changes here. For Uizze, run `sha256sum -c CHECKSUMS.sha256` within its directory. For Vercel, compare `sha256sum references/command.md` with its entry point.
4. From the repo root, list `.agents/skills/*/SKILL.md` and open the expected entry point. In a fresh Codex session, inspect the skills list where supported. Run both Jekyll builds and inspect their destinations for accidental inclusion of skills, AGENTS.md, internal tools, tests, or docs.
5. Review updates against dev. Keep enduring owner decisions in Lautner Design, implementation details in project docs, and provider text attributed to its source.

## Verification in Cloud Codex

On December 2, 2026, the local Codex app server returned all six project skills as enabled through its skills/list method for this checkout. Each front matter name matches its directory. Locked Jekyll builds for both the site root and /beta/ contained zero internal skill, tool, test, or documentation paths.
