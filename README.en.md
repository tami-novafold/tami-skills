# tami-skills

[한국어](README.md)

Claude Code skills I built for my own work and found useful enough to share. The skills are written in Korean and produce Korean output, but Claude follows them fine from any language you speak to it in.

| Skill | Say | You get |
|---|---|---|
| [Project setup](#project-setup-project-setup) | "set up this project" | Instruction files Claude reads every session, plus git and GitHub |
| [Project wrap-up](#project-wrap-up-project-wrapup) | "wrap up this phase" | Knowledge notes carried into your next project |
| [Product design docs](#product-design-docs-product-design-docs) | "turn this idea into design docs" | Seven linked design documents, from plan to test plan, with diagrams |

## Why

Handing work to Claude Code, the same chores keep coming back.

- Every new session, you explain again what the project is, how far it got, and what not to do.
- Claude forgets last week's mistake and makes it again.
- When a project ends, what you learned disappears with the chat.
- When an idea goes to development, the plan and the spec drift apart, and requirements never reach the tests.

These skills write that context into files Claude reads on its own, carry lessons from one project to the next, and turn a new product idea into one set of documents linked from plan to tests.

## Skills

### Project setup (`project-setup`)

Call it when you start a project. Claude asks a few questions, each with a suggested answer, and creates only the files your answers call for. Three files are always created:

| File | Purpose |
|---|---|
| `CLAUDE.md` | Rules Claude reads every time it works in this folder |
| `Plan.md` | One page on why and what you are building, and where you are now |
| `decisions.md` | A running log of decisions and lessons |

Depending on your answers it adds `DESIGN.md` (colors and type), `Taste.md` (references you like), and draft and release folders for web projects. It also initializes git, keeps `.env` out of commits before the first commit, and can create a private GitHub repository. Call it again mid-project and it only fills in what is missing.

### Project wrap-up (`project-wrapup`)

Call it when you finish a phase or close a project. It updates "where we are" in `Plan.md`, promotes mistakes that happened twice into `CLAUDE.md`, and, after asking you one by one, saves reusable lessons as notes in `knowledge/` in your home folder. Notes follow [OKF](https://github.com/GoogleCloudPlatform/open-knowledge-format) (Open Knowledge Format) and are plain Markdown. The next project setup reads them first.

### Product design docs (`product-design-docs`)

Call it when an idea needs to become documents a development team can start from. Claude asks only what it does not know, two or three questions at a time, writes down any assumptions it makes, and puts everything in one folder. Each document answers one question, so nothing is written twice.

| Document | Answers |
|---|---|
| `plan.md` | Why build this, and how will we judge success? |
| `PRD.md` | How must it behave? Requirements, acceptance criteria, screens, core flow |
| `spec.md`, `schema.sql` | How will we build it? Architecture, data model, API. `schema.sql` is actually run against PostgreSQL |
| `test-plan.md` | How will we verify it? Test-first order and what QA checks at each step |
| `stack.md` | Which technology, and why |
| `decisions.md` | Why did we decide this way? Options considered, who decided, when to revisit |
| `README.md`, `images/` | Reading order, and the diagrams |

What makes it different from a PRD template:

- Requirements reach the tests. The acceptance criterion ID (R4-2) goes into the test name, `it('[R4-2][T03] adjacent events do not overlap')`, so a requirement without a test shows up in the traceability table.
- One core rule goes all the way down. Instead of writing every requirement at the same depth, it picks the rule the product's value depends on and details it through the PRD, database constraints, and test steps.
- Diagrams are drawn, not generated. A small bundled SVG kit draws clean single-color diagrams instead of default Mermaid, and the text next to each diagram states the same point so an AI can read it too.

The example below is the "overlap rule" from the bundled sample. Events include their start and exclude their end, so an event ending at 15:00 and one starting at 15:00 do not overlap.

![Overlap rule boundary cases](skills/product-design-docs/examples/teum-scheduler/images/overlap-rule.svg)

The full sample, written by running this skill on the idea for a personal scheduling app called Teum, is in [examples/teum-scheduler/](skills/product-design-docs/examples/teum-scheduler/). Its `schema.sql` was run on PostgreSQL 16 to confirm that back-to-back events do not overlap.

## Requirements

- [Claude Code](https://code.claude.com/docs/en/setup)
- [Node.js](https://nodejs.org/) 22.20 or later (for `npx`, and for drawing diagrams)
- [git](https://git-scm.com/downloads)
- [GitHub CLI](https://cli.github.com/) (`gh`), only if you want Claude to create a GitHub repository
- [Playwright](https://playwright.dev/), optional, to preview diagrams as PNG

## Install

```bash
# macOS / Linux
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup --skill product-design-docs -g -a claude-code -y

# Windows (copies files instead of linking)
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup --skill product-design-docs -g -a claude-code -y --copy
```

Pass a single `--skill` to install just one. Restart Claude Code afterwards. To pin a version, add a tag after the repository name, for example `tami-novafold/tami-skills@v0.1.0`.

## License

[MIT](LICENSE)
