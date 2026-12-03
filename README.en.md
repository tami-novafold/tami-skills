# tami-skills

[한국어](README.md)

Claude Code skills I built for my own work and found useful enough to share. The skills are written in Korean and produce Korean output, but Claude follows them fine from any language you speak to it in.

| Skill | Say | You get |
|---|---|---|
| [Project setup](#project-setup-project-setup) | "set up this project" | Instruction files Claude reads every session, plus git and GitHub |
| [Project wrap-up](#project-wrap-up-project-wrapup) | "wrap up this phase" | Knowledge notes carried into your next project |

The product design docs skill (`product-design-docs`) has moved to [docs-before-code](https://github.com/tami-novafold/docs-before-code).

## Why

Handing work to Claude Code, the same chores keep coming back.

- Every new session, you explain again what the project is, how far it got, and what not to do.
- Claude forgets last week's mistake and makes it again.
- When a project ends, what you learned disappears with the chat.

These skills write that context into files Claude reads on its own, and carry lessons from one project to the next.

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

## Requirements

- [Claude Code](https://code.claude.com/docs/en/setup)
- [Node.js](https://nodejs.org/) 22.20 or later (for `npx`)
- [git](https://git-scm.com/downloads)
- [GitHub CLI](https://cli.github.com/) (`gh`), only if you want Claude to create a GitHub repository

## Install

```bash
# macOS / Linux
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup -g -a claude-code -y

# Windows (copies files instead of linking)
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup -g -a claude-code -y --copy
```

Pass a single `--skill` to install just one. Restart Claude Code afterwards. To pin a version, add a tag after the repository name, for example `tami-novafold/tami-skills@v0.1.0`.

## License

[MIT](LICENSE)
