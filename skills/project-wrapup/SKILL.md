---
name: project-wrapup
description: 프로젝트 마무리. 한 단계가 끝났거나 프로젝트를 닫을 때, decisions.md 의 배운 점과 Taste.md 의 원칙 가운데 다른 프로젝트에도 통하는 것을 골라 홈 폴더 knowledge/ 에 OKF 형식 지식 노트로 남긴다. 두 번 나온 실수는 CLAUDE.md 함정으로 올리고 Plan.md 지금 위치를 정리한다. "프로젝트 마무리", "이번 단계 끝", "배운 거 정리해줘", "회고하자", "지식 노트 남겨줘", "wrap up this project" 같은 요청에 쓴다. 새 프로젝트를 여는 일은 project-setup 이 맡는다.
license: MIT
---

# 프로젝트 마무리

프로젝트에서 배운 것을 다음 프로젝트로 넘기는 스킬이다. project-setup 이 시작할 때 `~/knowledge/index.md` 를 읽기 때문에, 여기서 남긴 노트가 다음 프로젝트 `CLAUDE.md` 의 함정 칸으로 돌아간다.

처음 쓰는 사람에게는 "이번 프로젝트에서 배운 점을 다음에도 쓸 수 있게 정리하는 단계예요"라고 먼저 말한다.

## 1. 프로젝트 안 정리

`project-setup` 을 먼저 쓰지 않았어도 이 스킬을 쓸 수 있다. 아래 파일 가운데 **있는 파일에 해당하는 단계만** 하고, 없는 파일은 건너뛴다. 지침 파일을 새로 만드는 일은 이 스킬의 범위가 아니다. 필요하면 `project-setup` 을 권한다.

1. **`Plan.md`**: `## 지금 위치` 를 지금 상태로 고친다. 로드맵에서 끝난 칸에 체크한다
2. **두 번 나온 회고 올리기**: `decisions.md` 의 `[회고]` 가운데 같은 내용이 두 번 이상이면 `CLAUDE.md` 의 `## 함정과 교정` 에 한 줄로 올린다
3. **두 번 나온 디자인 판단 올리기**: `Taste.md` 판정 사례에서 같은 이유가 두 번 나오면 `Taste.md` 의 `## 원칙` 에 문장으로 올린다. `DESIGN.md` 가 있으면 내용을 옮겨 적지 말고 `Taste.md` 원칙을 가리키는 한 줄만 둔다
4. **원래 항목은 지우지 않는다.** 판단의 근거라서 남겨 두고, 끝에 어디로 올렸는지만 표시한다(예: `→ CLAUDE.md 함정과 교정`, `→ Taste.md 원칙`). 같은 문장을 두 곳에 옮겨 적지 않기 위해서다

## 2. 지식 노트로 증류

**고르는 기준:** 다른 프로젝트에서도 행동을 바꿀 것만 남긴다. 이 프로젝트에만 해당하는 사정(이 고객, 이 파일 이름)은 남기지 않는다.

**후보를 먼저 보여 주고 승인받는다.** 한 줄씩 "이걸 남길까요?"로 묻고, 승인한 것만 쓴다. 후보가 없으면 "이번에는 남길 만한 게 없어요"라고 말하고 끝낸다.

**어디에:** 사용자 홈 폴더의 `knowledge/` 한 곳(Mac `~/knowledge/`, Windows `%USERPROFILE%\knowledge\`). 프로젝트가 여러 개여도 지식은 한곳에 쌓여야 다음에 꺼내 쓸 수 있다. 작업 폴더 밖이라 쓰기 권한을 물을 수 있다. 처음이면 폴더와 `index.md` 를 만든다.

**형식:** [OKF](https://github.com/GoogleCloudPlatform/open-knowledge-format)(Open Knowledge Format)를 줄여 쓴다. 노트 하나가 마크다운 파일 하나다. 양식은 [references/note-template.md](references/note-template.md).
- `type`: 필수. `principle`(원칙) · `pitfall`(함정) · `decision`(다시 쓸 결정) 셋 중 하나
- `description`: 한 문장 요약. `index.md` 목록에도 이 문장을 쓴다
- `status`: `draft` · `stable` · `deprecated`. 생략하면 `stable`
- `stale_after`: 낡을 날짜(절대 시각). 도구 · 가격처럼 바뀌는 내용에만 단다
- `index.md` 와 `log.md` 는 OKF 가 정한 예약 이름이라 노트 파일 이름으로 쓰지 않는다

**이미 비슷한 노트가 있으면** 새로 만들지 않고 그 노트를 고친다. 내용이 틀린 것으로 드러난 노트는 지우지 않고 `status: deprecated` 로 바꾼다.

## 3. 끝맺음

남긴 노트 목록과 `index.md` 경로를 보여 준다. 그리고 "다음 프로젝트를 project-setup 으로 시작하면 이 노트를 먼저 읽어요"라고 알린다.
