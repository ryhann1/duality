# Halaman User Duality

1. Salin semua folder/file di zip ini ke root project `duality` (timpa jika ditanya):
   - app/globals.css, app/layout.tsx, app/page.tsx (menimpa bawaan Next.js)
   - app/(user)/layout.tsx, app/(user)/home/page.tsx, app/actions.ts, app/icon.svg
   - components/*, lib/*, prisma/schema.prisma, public/logo.svg
2. Migrasi (schema bertambah: saved_games, collection_games, users.notifSeenAt):
   npx prisma migrate dev --name add_saved_collection_notif
3. Pastikan data seed ada: npx prisma db seed
4. Jalankan: npm run dev  ->  http://localhost:3000  (otomatis ke /home)

Catatan
- Belum ada login: lib/current-user.ts memakai akun user@duality.test dari seed.
- Link game mengarah ke /game/[slug] (halaman detail belum dibuat).
- Untuk mencoba tab Simpan/Koleksi: isi tabel saved_games / collection_games lewat `npx prisma studio`.
