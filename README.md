# Mùa Hè Xanh 2026 — Campaign Hub

Nền tảng quản trị chiến dịch cho team 3 leader **Quang Chính**, **Nguyễn Sáng**, **Quỳnh Anh**.

Built with Next.js 16 (App Router) + Supabase (Postgres) + Tailwind CSS 4.
Free-tier ready: GitHub + Vercel + Supabase = $0/tháng.

## 🌿 Tính năng

- **Dashboard tổng quan** — KPI, timeline chiến dịch, workload theo người, recent activity, kudos
- **Công việc** — Kanban + List view, ưu tiên P0–P3, due date, comments, mention, tags
- **Quyết định** — Decision log để không "tao tưởng đã chốt rồi mà 😅"
- **Họp** — Agenda + biên bản + action items, gắn người tham dự
- **Tài liệu** — Hub link Drive/Sheet/Doc/Notion với search
- **Khen team (Kudos)** — Gửi lời khen với emoji + leaderboard
- **Hoạt động cá nhân** — Log riêng từng người, streak check-in, stats
- **Daily check-in** — 3 câu hỏi mỗi sáng: hôm qua / hôm nay / blockers + mood
- **Notifications** — In-app bell, fan-out tự động khi giao việc / hoàn thành / kudos
- **Quick command (`Ctrl+K`)** — Search và tạo nhanh từ bất cứ đâu
- **Confetti khi hoàn thành việc** 🎉 — vì cần được celebrate

---

## 🚀 Setup lần đầu (5 bước)

### 1. Cài đặt schema database

1. Vào [Supabase Dashboard](https://supabase.com/dashboard) → project **vqbcfiqivnxgkctmfmxv**
2. Mở **SQL Editor** (icon ⚡ bên trái)
3. Mở file [`supabase/schema.sql`](./supabase/schema.sql), copy toàn bộ
4. Paste vào SQL Editor → bấm **Run**

### 2. Lấy service role key

1. Trong Supabase Dashboard → **Settings** → **API**
2. Copy **service_role** key (mục **Project API keys**, không phải **anon**!)
3. ⚠️ Key này là **secret** — không commit lên git, không paste lên Slack/Zalo public

### 3. Sinh session secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy output ra.

### 4. Sửa `.env.local`

```bash
NEXT_PUBLIC_SUPABASE_URL=https://vqbcfiqivnxgkctmfmxv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_zJISitvj6bf7x8Dv8-YyHg_i5y7s03f
SUPABASE_SERVICE_ROLE_KEY=<paste service_role key từ bước 2>
SESSION_SECRET=<paste output từ bước 3>
```

### 5. Seed 3 leader accounts

```bash
npm run seed
```

Output sẽ in ra 3 cặp username/passcode mặc định:

| Tên          | Username | Passcode mặc định |
| ------------ | -------- | ----------------- |
| Quang Chính  | `chinh`  | `chinh2026`       |
| Nguyễn Sáng  | `sang`   | `sang2026`        |
| Quỳnh Anh    | `quynh`  | `quynh2026`       |

> 🔐 **Đổi passcode**: sửa `scripts/seed-users.mjs` rồi chạy lại `npm run seed`.

---

## 💻 Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000), đăng nhập với 1 trong 3 tài khoản ở trên.

---

## ☁️ Deploy lên Vercel (free)

1. **Push code lên GitHub** (đã có repo `MuaHeXanh2026`):

   ```bash
   git push -u origin main
   ```

2. **Connect Vercel**:
   - Vào [vercel.com/new](https://vercel.com/new)
   - Import repo `MuaHeXanh2026`
   - **Framework Preset**: Next.js (auto-detect)
   - **Environment Variables**: thêm 4 biến giống `.env.local`:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY` ← phải có
     - `SESSION_SECRET` ← phải có
   - Bấm **Deploy** → 2 phút sau có URL chạy thật.

3. **Từ giờ**: mỗi `git push` = deploy tự động.

---

## 🗺 Cấu trúc thư mục

```
muahexanh2026/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/login/        ← Trang đăng nhập
│  │  ├─ (app)/               ← App layout (sidebar + topbar)
│  │  │  ├─ dashboard/        ← Tổng quan chiến dịch
│  │  │  ├─ tasks/            ← Kanban + List + dialog
│  │  │  ├─ decisions/        ← Decision log
│  │  │  ├─ meetings/         ← Meeting notes
│  │  │  ├─ documents/        ← Document hub
│  │  │  ├─ kudos/            ← Gửi lời khen
│  │  │  └─ me/               ← Hoạt động riêng + stats
│  │  ├─ actions/             ← Server actions (auth, tasks, ...)
│  │  └─ api/                 ← Route handlers (comments fetch)
│  ├─ components/             ← UI primitives + app components
│  ├─ lib/                    ← supabase, session, DAL, utils
│  └─ proxy.ts                ← Middleware bảo vệ route
├─ supabase/
│  └─ schema.sql              ← Database migration
├─ scripts/
│  └─ seed-users.mjs          ← Seed 3 user lúc init
└─ .env.local                 ← Secret (KHÔNG commit)
```

---

## 🔒 Bảo mật

- Mỗi user có **passcode hash bằng bcrypt** (cost 10), không lưu plain-text
- Session JWT (HS256) lưu trong **HTTP-only cookie**, không reachable từ JS client
- Tất cả DB query đi qua **service_role** trên server (Next.js Server Actions)
- Anon (publishable) key + RLS deny-all = client browser không động được vào DB
- Activity log lưu **mọi hành động** kèm `actor_id` để audit sau

---

## 🐛 Troubleshooting

**Build báo `SESSION_SECRET env var is required`**
→ Bạn quên set `SESSION_SECRET` trong `.env.local` hoặc Vercel env vars.

**Login fail "Tên đăng nhập hoặc mã khoá không đúng"**
→ Chạy `npm run seed` lại để re-create users với passcode chuẩn.

**Schema migration báo lỗi "relation already exists"**
→ Đó là OK — schema.sql tự `DROP IF EXISTS` trước khi `CREATE`.

**Dashboard trống dù đã tạo task**
→ Check Supabase Dashboard → Table Editor → bảng `tasks` có data không. Nếu có nhưng dashboard không hiện → có thể là cache, F5 thử.

---

## 🌱 Roadmap (ngoài phase 1)

- [ ] Drag-drop Kanban (hiện tại đang dùng nút chuyển cột)
- [ ] Email digest sáng thứ Hai (Resend free 100/ngày)
- [ ] Recurring task (việc lặp lại theo tuần)
- [ ] Mobile PWA (cài như app)
- [ ] Realtime collaboration (Supabase Realtime channel)
- [ ] Export biên bản họp ra PDF
- [ ] Calendar view cho timeline

---

🌿 *Made with care for Mùa Hè Xanh 2026.*
