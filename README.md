# 미세먼지 경보 시스템

공공데이터 API 기반 미세먼지 경보 현황 조회 및 통계 웹 서비스

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| ORM | Prisma 7.4 |
| DB | SQLite (better-sqlite3) |
| 지도 | Leaflet / React-Leaflet |
| HTTP | Axios |
| Style | Inline CSS (No CSS Framework) |

---

## 프로젝트 구조

```
src/
├── app/
│   ├── page.tsx                    # 메인 페이지 (UI-PM-001)
│   ├── stats/
│   │   └── page.tsx                # 통계 페이지 (UI-PM-002)
│   └── api/
│       ├── dust-alert/
│       │   └── route.ts            # 실시간 공공API 조회 + DB 자동 upsert
│       └── dust-collect/
│           └── route.ts            # 과거 데이터 수집 (POST) / DB 조회 (GET)
├── components/                     # 공통 모듈
├── lib/
│   └── prisma.ts                   # Prisma 싱글톤
└── db/
    └── prisma/
        ├── schema.prisma           # DB 스키마
        └── dev.db                  # SQLite DB 파일
```

---

## 화면 구성

### UI-PM-001 메인 페이지 (`/`)

| 영역 | 설명 |
|------|------|
| ① 지역별 미세먼지 경보 지도 | 지도에 경보 발령 지역 마커 표시 |
| ② 내 위치 지역 경보 | GPS 또는 지역 직접 선택으로 현재 경보 조회 |
| ③ 검색 | 연도 / 지역 / 항목(PM2.5·PM10) 필터 검색 |

### UI-PM-002 통계 페이지 (`/stats`)

| 영역 | 설명 |
|------|------|
| 막대 차트 | 연도별 PM2.5 / PM10 평균 농도 비교 |
| 도넛 차트 | 시도별 경보 발령 빈도수 |

---

## DB 스키마

```prisma
model Alert {
  sn           Int       @id @default(autoincrement())
  dataDate     DateTime?
  districtName String?
  moveName     String?
  itemCode     String?   // PM25 | PM10
  issueGbn     String?   // 주의보 | 경보

  issueInfos   IssueInfo[]
  clearInfos   ClearInfo[]
}

model IssueInfo {
  issueId   Int       @id @default(autoincrement())
  sn        Int
  issueDate DateTime?
  issueTime String?
  issueVal  String?
  alert     Alert @relation(fields: [sn], references: [sn], onDelete: Cascade)
}

model ClearInfo {
  clearId   Int       @id @default(autoincrement())
  sn        Int
  clearDate DateTime?
  clearTime String?
  clearVal  String?   // null이면 현재 경보 중
  alert     Alert @relation(fields: [sn], references: [sn], onDelete: Cascade)
}
```

---

## API

### `GET /api/dust-alert`

공공데이터 API에서 실시간 데이터를 조회하고 DB에 자동으로 upsert합니다.

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| year | string | 현재 연도 | 조회 연도 |
| pageNo | string | 1 | 페이지 번호 |
| numOfRows | string | 100 | 조회 건수 |

```json
// 응답
{
  "totalCount": 102,
  "items": [
    {
      "sn": "99",
      "districtName": "대전",
      "moveName": "서부권역",
      "itemCode": "PM25",
      "issueGbn": "주의보",
      "issueDate": "2026-02-14",
      "issueTime": "03:00",
      "issueVal": "75",
      "clearDate": "2026-02-14",
      "clearTime": "18:00",
      "clearVal": "33"
    }
  ]
}
```

### `POST /api/dust-collect`

과거 연도 데이터를 공공API에서 전체 수집해 DB에 저장합니다.

```json
// 요청
{ "years": [2022, 2023, 2024, 2025] }

// 응답
{
  "ok": true,
  "summary": {
    "2022": { "saved": 312, "skipped": 0 },
    "2023": { "saved": 287, "skipped": 0 }
  }
}
```

### `GET /api/dust-collect`

DB에 저장된 데이터를 지역·항목 필터로 조회합니다.

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| year | string | 조회 연도 |
| district | string | 지역명 (예: 서울) |
| itemCode | string | PM25 \| PM10 |

---

## 환경 변수

`.env.local` 파일을 프로젝트 루트에 생성하세요.

```env
# 공공데이터 API
NEXT_SERVICE_KEY=발급받은_서비스키
NEXT_PUBLIC_DATA_API=https://공공데이터_API_엔드포인트

# SQLite DB 경로
DATABASE_URL="file:./src/db/prisma/dev.db"
```

---

## 설치 및 실행

```bash
# 패키지 설치
npm install

# DB 마이그레이션
npx prisma migrate dev --name init

# 과거 데이터 수집 (최초 1회)
curl -X POST http://localhost:3000/api/dust-collect \
  -H "Content-Type: application/json" \
  -d '{"years": [2022, 2023, 2024, 2025]}'

# 개발 서버 실행
npm run dev
```

---

## 데이터 흐름

```
공공데이터 API
    │
    ├─ GET /api/dust-alert ──→ 클라이언트 (실시간 현황)
    │        └─ (백그라운드) DB upsert
    │
    └─ POST /api/dust-collect ──→ DB 전체 저장 (최초 1회)
              │
              └─ GET /api/dust-collect ──→ 클라이언트 (검색·통계)
```

### 현재 경보 판별 기준

`ClearInfo.clearVal`이 `null` 또는 빈값이면 현재 경보 발령 중으로 판별합니다.

---

## 주요 의존성

```json
{
  "dependencies": {
    "next": "^15.x",
    "prisma": "^7.4.0",
    "@prisma/client": "^7.4.0",
    "@prisma/adapter-better-sqlite3": "^7.4.0",
    "better-sqlite3": "^9.x",
    "axios": "^1.x",
    "leaflet": "^1.9.4",
    "react-leaflet": "^4.x"
  },
  "devDependencies": {
    "@types/leaflet": "^1.9.x",
    "@types/better-sqlite3": "^7.x",
    "@types/react": "^18.x",
    "@types/react-dom": "^18.x",
    "typescript": "^5.x"
  }
}
```"# alert_project" 
