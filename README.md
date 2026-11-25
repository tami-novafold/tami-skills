# tami-skills

필요해서 만들어 쓰다가, 다른 사람에게도 쓸모 있겠다 싶은 것만 골라 공개하는 Claude Code 스킬 모음입니다. 한국어로 쓰였고, Claude Code 를 처음 쓰는 분도 따라올 수 있게 만들었습니다.

## 스킬

| 스킬 | 언제 | 하는 일 |
|---|---|---|
| [project-setup](skills/project-setup/SKILL.md) (프로젝트 셋업) | 새 프로젝트를 시작할 때, 진행 중에 화면 · 배포가 새로 생겼을 때 | 무엇을 만들지 짧게 묻고, 필요한 지침 파일(`CLAUDE.md` · `Plan.md` · `decisions.md` 등)과 git · `.env` · GitHub 를 챙깁니다 |
| [project-wrapup](skills/project-wrapup/SKILL.md) (프로젝트 마무리) | 한 단계가 끝났을 때, 프로젝트를 닫을 때 | 배운 점을 정리해 홈 폴더 `knowledge/` 에 지식 노트로 남깁니다. 다음 프로젝트를 셋업할 때 이 노트를 먼저 읽습니다 |

두 스킬은 함께 쓰면 고리가 닫힙니다. 셋업으로 시작하고, 마무리로 배운 것을 남기고, 다음 셋업이 그걸 다시 꺼내 씁니다.

## 준비물

- [Claude Code](https://code.claude.com/docs/en/setup)
- [Node.js](https://nodejs.org/) 22.20 이상 (설치 명령 `npx` 가 씁니다)
- [git](https://git-scm.com/downloads). Windows 는 Git for Windows 를 설치합니다
- GitHub 에 올리려면 [GitHub CLI](https://cli.github.com/) (`gh`) 와 로그인(`gh auth login`)

## 설치

터미널(Mac) 또는 PowerShell(Windows)에서 실행합니다. `-g` 는 모든 폴더에서 쓸 수 있게 설치한다는 뜻입니다.

```bash
# Mac
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup -g -a claude-code -y

# Windows
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup -g -a claude-code -y --copy
```

특정 버전으로 고정하려면 레포 이름 뒤에 태그를 붙입니다(예: `tami-novafold/tami-skills@v0.1.0`).

설치한 뒤 Claude Code 를 다시 열면 됩니다.

## 쓰는 법

새 프로젝트 폴더를 열고 Claude Code 에 이렇게 말합니다.

```
프로젝트 셋업해줘
```

한 단계를 끝냈을 때는 이렇게 말합니다.

```
이번 단계 마무리해줘
```

## 라이선스

[MIT](LICENSE). 자유롭게 고쳐 쓰고 다시 배포해도 됩니다.
