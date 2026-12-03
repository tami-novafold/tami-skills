-- 틈 데이터베이스 정의 (PostgreSQL 16, Supabase)
-- 설명: spec.md 2절 "데이터 모델". 왜 이렇게 저장하는지는 그 절에 있다.
-- 실행 순서: 0001 → 0002 → 0003. 되돌릴 때는 역순으로 표를 지운다.
-- Supabase의 auth 스키마(auth.users, auth.uid())가 있다고 가정한다.

-- ============================================================
-- 0001 사용자와 일정
-- ============================================================

-- 사용자 번호와 시간 구간을 한 인덱스로 묶는 데 필요하다.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE users (
  id                   uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                text NOT NULL UNIQUE,
  timezone             text NOT NULL DEFAULT 'Asia/Seoul',             -- 표시와 반복 계산 기준 시간대 (D3)
  default_reminder_min int  NOT NULL DEFAULT 10
                       CHECK (default_reminder_min IN (0, 10, 30, 60)),  -- 새 일정의 기본 알림 (R7-1)
  created_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,   -- 소유자. 나중의 공유 기능 대비
  title         text NOT NULL
                CHECK (char_length(btrim(title)) BETWEEN 1 AND 100),    -- 공백뿐인 제목 금지, 100자 (R1-3)
  note          text,
  start_at      timestamptz NOT NULL,                                   -- 표준시 저장 (D3)
  end_at        timestamptz NOT NULL,
  is_all_day    boolean NOT NULL DEFAULT false,
  all_day_date  date,                                                   -- 종일 일정의 원래 날짜 (R1-4)
  -- 시작 포함, 끝 미포함 구간. 겹침 조회에만 쓰고 직접 쓰지 않는다 (R4-2, D5).
  period        tstzrange GENERATED ALWAYS AS (tstzrange(start_at, end_at, '[)')) STORED,
  reminder_min  int  NOT NULL DEFAULT 10 CHECK (reminder_min IN (0, 10, 30, 60)),  -- (R7-1)
  source        text NOT NULL DEFAULT 'form'
                CHECK (source IN ('quick_add', 'form')),                -- 입력 출처. 지표와 다음 버전 대비
  version       int  NOT NULL DEFAULT 1,                                -- 동시 수정 확인 (R3-3)
  deleted_at    timestamptz,                                            -- 삭제 시각. 실행 취소용 (R3-2)
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_range   CHECK (end_at > start_at),                     -- 종료는 시작보다 늦다 (R1-2)
  CONSTRAINT chk_all_day CHECK (is_all_day = (all_day_date IS NOT NULL))
);

-- 겹침 후보 조회용 인덱스. 겹침을 막는 제약이 아니다 (D9).
CREATE INDEX idx_events_conflict ON events USING gist (user_id, period)
  WHERE deleted_at IS NULL AND is_all_day = false;

-- 주간·일간 보기 조회용 (R5).
CREATE INDEX idx_events_view ON events (user_id, start_at)
  WHERE deleted_at IS NULL;

-- 본인 데이터만 보고 고칠 수 있다.
ALTER TABLE users  ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_self   ON users  USING (id = auth.uid())      WITH CHECK (id = auth.uid());
CREATE POLICY events_owner ON events USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============================================================
-- 0002 반복 규칙
-- ============================================================

CREATE TABLE recurrence_rules (
  event_id    uuid PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE,
  freq        text NOT NULL CHECK (freq IN ('DAILY', 'WEEKLY')),        -- 매일, 매주만 (R6-1)
  by_weekday  smallint[] NOT NULL DEFAULT '{}',                         -- 1=월요일 … 7=일요일
  until_date  date,                                                     -- 끝나는 날짜 (R6-1)
  count       int CHECK (count BETWEEN 1 AND 366),                      -- 끝나는 횟수. 계산 상한과 같다
  CONSTRAINT chk_end    CHECK (NOT (until_date IS NOT NULL AND count IS NOT NULL)),  -- 둘 중 하나만
  CONSTRAINT chk_weekly CHECK (freq = 'DAILY' OR cardinality(by_weekday) > 0)
);

ALTER TABLE recurrence_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY rules_owner ON recurrence_rules
  USING      (EXISTS (SELECT 1 FROM events e WHERE e.id = event_id AND e.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM events e WHERE e.id = event_id AND e.user_id = auth.uid()));

-- ============================================================
-- 0003 알림
-- ============================================================

CREATE TABLE reminders (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id         uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  occurrence_start timestamptz NOT NULL,                                -- 반복 일정이면 회차 시작
  fire_at          timestamptz NOT NULL,                                -- 보낼 시각 (R7-2)
  status           text NOT NULL DEFAULT 'PENDING'
                   CHECK (status IN ('PENDING', 'SENT', 'FAILED', 'CANCELED')),
  attempts         int  NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 3),  -- 세 번 실패하면 FAILED
  UNIQUE (event_id, occurrence_start)                                   -- 같은 회차 알림 중복 방지
);

-- 알림 워커가 보낼 예약을 찾을 때 쓴다.
CREATE INDEX idx_reminders_due ON reminders (fire_at) WHERE status = 'PENDING';

-- reminders는 알림 워커(서비스 권한)만 읽고 쓰므로 사용자 정책을 두지 않는다.
-- 보안을 켜고 정책이 없으면 일반 사용자에게는 아무 행도 보이지 않는다.
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE TABLE push_subscriptions (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint  text NOT NULL UNIQUE,                                       -- 브라우저별 푸시 주소
  keys      jsonb NOT NULL                                              -- 웹 푸시 암호화 키
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_owner ON push_subscriptions
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============================================================
-- 자주 쓰는 조회
-- ============================================================

-- 겹침 후보: 단발 일정 ($1 사용자, $2 시작, $3 종료, $4 제외할 일정)
-- SELECT * FROM events
--  WHERE user_id = $1 AND deleted_at IS NULL AND is_all_day = false
--    AND period && tstzrange($2, $3, '[)')
--    AND id IS DISTINCT FROM $4;

-- 겹침 후보: 반복 일정 ($5 사용자 시간대)
-- SELECT e.*, r.* FROM events e JOIN recurrence_rules r ON r.event_id = e.id
--  WHERE e.user_id = $1 AND e.deleted_at IS NULL AND e.is_all_day = false
--    AND e.start_at < $3
--    AND (r.until_date IS NULL OR r.until_date >= ($2 AT TIME ZONE $5)::date);

-- 알림 워커: 보낼 예약 가져오기
-- SELECT * FROM reminders
--  WHERE status = 'PENDING' AND fire_at <= now()
--  ORDER BY fire_at LIMIT 100
--  FOR UPDATE SKIP LOCKED;
