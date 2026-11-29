# Duality: landing, login, register, sesi

1. Ekstrak zip ke root project, timpa file yang ada.
   File yang DITIMPA: app/page.tsx, components/Brand.tsx (baru), components/AppShell.tsx,
   components/UserShell.tsx, components/icons.tsx, lib/current-user.ts.
2. npm i bcryptjs
3. .env -> AUTH_SECRET="string-acak-32+-karakter"
   (node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
4. Hapus file lama yang tidak dipakai (kalau masih ada):
   app/landing.module.css, app/dq-tokens.css, app/(auth)/auth.module.css, public/duality-logo.svg
5. Hapus cache lalu jalankan ulang: Remove-Item -Recurse -Force .next ; npm run dev

Catatan
- Guest: tombol Collection/Saved di home mengarahkan ke /login?next=...
- User lama dari seed tidak bisa login kalau passwordnya bukan hash bcrypt. Daftar akun baru lewat /register.
- Admin diarahkan ke "/admin" setelah login (ADMIN_HOME di app/(auth)/actions.ts).
- Tombol Save/Collection di halaman detail game dan link itch.io BELUM digerbang
  (halaman detailnya belum kulihat). Pakai requireUser() / getSessionUser() dari lib/session.ts.
