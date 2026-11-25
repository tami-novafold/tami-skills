# 지식 노트 양식

파일 하나에 노트 하나. 파일 이름은 내용을 짧게 줄인다(예: `env-before-first-commit.md`). `index.md` · `log.md` 는 쓰지 않는다.

## 노트

```markdown
---
type: pitfall
description: 첫 커밋 전에 .gitignore 로 .env 를 빼지 않으면 키가 GitHub 기록에 남는다.
status: stable
---

# .env 는 첫 커밋 전에 뺀다

[무슨 일이 있었고, 다음엔 무엇을 하는가. 이 노트만 읽어도 이해되게 쓴다]

출처 프로젝트: [이름] · YYYY-MM-DD
```

- `type` 은 `principle` · `pitfall` · `decision` 중 하나
- 바뀌기 쉬운 내용(도구 버전 · 가격 · 화면 메뉴)이면 `stale_after: 2027-06-30T00:00:00+09:00` 처럼 낡을 날짜를 단다

## knowledge/index.md

노트 목록이다. 노트를 더하거나 고칠 때마다 같이 고친다.

```markdown
# 지식 노트

# 원칙
* [제목](파일.md) - description 한 문장

# 함정
* [제목](파일.md) - description 한 문장

# 결정
* [제목](파일.md) - description 한 문장
```
