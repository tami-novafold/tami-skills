# tami-skills

[English](README.en.md)

Claude Code로 일하며 직접 만들어 쓰던 스킬 가운데, 다른 분께도 쓸모가 있겠다 싶은 것을 골라 공개합니다. 한국어로 썼고, Claude Code를 이번에 처음 설치한 분도 따라올 수 있게 설명했습니다.

| 스킬 | 이렇게 말하면 | 만들어 주는 것 |
|---|---|---|
| [프로젝트 셋업](#프로젝트-셋업-project-setup) | "프로젝트 셋업해줘" | AI가 세션마다 읽는 지침 파일, git · GitHub |
| [프로젝트 마무리](#프로젝트-마무리-project-wrapup) | "이번 단계 마무리해줘" | 다음 프로젝트로 넘길 지식 노트 |

제품 설계 문서 스킬(`product-design-docs`)은 [docs-before-code](https://github.com/tami-novafold/docs-before-code)로 옮겼습니다.

## 왜 만들었나

Claude Code에게 일을 맡기다 보면 같은 수고가 되풀이됩니다.

- 새 세션을 열 때마다 "이 프로젝트는 뭘 만드는 거고, 어디까지 했고, 뭘 하면 안 되는지"를 다시 설명해야 합니다
- AI가 지난번 실수를 기억하지 못해 같은 실수를 또 합니다
- 프로젝트를 끝내고 나면 배운 것이 대화창과 함께 사라집니다

이 스킬들은 그 설명을 파일로 남겨 AI가 세션마다 스스로 읽게 하고, 한 프로젝트에서 배운 점을 다음 프로젝트로 넘겨 줍니다.

## 들어 있는 스킬

### 프로젝트 셋업 (`project-setup`)

새 프로젝트를 시작할 때 부릅니다. Claude가 무엇을 만들지 몇 가지 묻고, 답에 맞는 파일만 골라 만들어 줍니다. 질문마다 예상 답을 붙여 주므로 대부분 "네"라고만 답하면 됩니다.

어떤 답을 하든 아래 세 파일은 항상 만듭니다.

| 파일 | 하는 일 |
|---|---|
| `CLAUDE.md` | AI가 이 폴더에서 일할 때마다 읽는 규칙 메모. 세션이 바뀌어도 같은 설명을 반복하지 않게 해 줍니다 |
| `Plan.md` | 왜 · 무엇을 만드는지, 지금 어디까지 왔는지 적는 한 장. 다음 날 열어도 바로 이어서 일할 수 있습니다 |
| `decisions.md` | 정한 것과 배운 점을 쌓는 기록장. 같은 실수를 두 번 하면 여기서 드러납니다 |

답에 따라 더 만드는 것도 있습니다. 화면이 있으면 색 · 글꼴 규칙을 담은 `DESIGN.md`, 참고할 디자인이 있으면 취향을 모으는 `Taste.md`, 웹에 배포할 계획이면 시안과 확정본을 나누는 폴더를 만들어 줍니다.

git 저장소와 `.env`(토큰 · 키를 넣는 파일)도 순서대로 챙깁니다. 키가 실수로 GitHub에 올라가지 않도록 `.env`를 커밋 대상에서 먼저 빼 두고 첫 커밋을 합니다. 원하면 비공개 GitHub 레포까지 만들어 올려 줍니다.

진행 중에 다시 불러도 처음부터 묻지 않습니다. "이제 화면이 생겼어", "배포하기로 했어"처럼 바뀐 부분만 확인하고 빠진 파일만 더합니다.

### 프로젝트 마무리 (`project-wrapup`)

한 단계를 끝냈거나 프로젝트를 닫을 때 부릅니다.

1. `Plan.md`의 「지금 위치」를 정리합니다
2. 두 번 이상 나온 실수는 `CLAUDE.md`의 「함정과 교정」으로 올려 다시 반복하지 않게 합니다
3. 다른 프로젝트에서도 쓸 만한 배운 점을 골라, 하나씩 확인받은 뒤 홈 폴더의 `knowledge/`에 지식 노트로 남깁니다

지식 노트는 [OKF](https://github.com/GoogleCloudPlatform/open-knowledge-format)(Open Knowledge Format, Google Cloud 가 공개한 지식 문서 형식)를 따릅니다. 평범한 마크다운 파일이라 메모장으로도 열 수 있습니다.

### 두 스킬은 이렇게 이어집니다

```text
프로젝트 셋업 ──▶ 작업 ──▶ 프로젝트 마무리 ──▶ knowledge/ 에 지식 노트
      ▲                                              │
      └────── 다음 프로젝트를 셋업할 때 먼저 읽음 ◀──────┘
```

다음 프로젝트를 셋업할 때 Claude가 이 노트를 먼저 읽고, 새 프로젝트에 해당하는 함정을 `CLAUDE.md`에 미리 적어 둡니다. 프로젝트를 거듭할수록 AI가 덜 헤매게 됩니다.

## 준비물

| 항목 | 설명 |
|---|---|
| [Claude Code](https://code.claude.com/docs/en/setup) | 스킬을 실행하는 AI 코딩 도구입니다 |
| [Node.js](https://nodejs.org/) 22.20 이상 | 설치 명령 `npx`가 씁니다 |
| [git](https://git-scm.com/downloads) | 파일의 변경 기록을 남기는 도구입니다. Windows는 Git for Windows를 설치합니다 |
| [GitHub CLI](https://cli.github.com/) (`gh`) | GitHub에 올릴 때만 필요합니다. 설치 뒤 Claude Code 입력창에 `! gh auth login`을 쳐서 로그인합니다 |

## 설치

Mac은 터미널, Windows는 PowerShell에서 실행합니다. `-g`는 어느 폴더에서든 쓸 수 있게 설치한다는 뜻입니다. Windows 명령 끝의 `--copy`는 바로가기(링크) 대신 파일을 복사해서 설치하라는 뜻입니다. Windows는 권한 설정에 따라 링크 만들기가 막힐 수 있어서 복사가 더 안전합니다.

```bash
# Mac
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup -g -a claude-code -y

# Windows
npx skills add tami-novafold/tami-skills --skill project-setup --skill project-wrapup -g -a claude-code -y --copy
```

하나만 받고 싶으면 `--skill`을 하나만 적습니다(예: `--skill project-setup`). 설치한 뒤 Claude Code를 다시 열면 바로 쓸 수 있습니다.

특정 버전으로 고정하려면 레포 이름 뒤에 태그를 붙입니다(예: `tami-novafold/tami-skills@v0.1.0`).

## 쓰는 법

새 프로젝트 폴더를 VS Code로 열고 Claude Code에 이렇게 말합니다.

```text
프로젝트 셋업해줘
```

Claude가 무엇을 만들지 묻고, 답에 맞게 파일을 만든 뒤 무엇을 만들었는지 보여 줍니다. 만들어진 파일은 AI가 읽는 메모라서 직접 고치지 않아도 됩니다. 방향이 바뀌면 말로 알려 주세요.

한 단계를 끝냈을 때는 이렇게 말합니다.

```text
이번 단계 마무리해줘
```

## 자주 묻는 것

**이미 진행 중인 프로젝트에도 쓸 수 있나요?**
네. 그 폴더에서 「프로젝트 셋업해줘」라고 하면 있는 파일은 건드리지 않고 빠진 것만 더합니다.

**Orca 같은 도구로 워크트리를 나눠 쓰고 있어요.**
셋업은 원본 프로젝트 폴더에서 먼저 해 주세요. 워크트리 안에서 부르면 Claude가 원본 폴더로 안내합니다.

**배포나 데이터베이스 연결도 해 주나요?**
아니요. 폴더와 GitHub까지 준비하고, Vercel · Supabase 같은 서비스 연결은 다음 단계에서 따로 합니다.

## 라이선스

[MIT](LICENSE). 자유롭게 고쳐 쓰고 다시 배포해도 됩니다.
