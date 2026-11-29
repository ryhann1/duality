# Duality: halaman admin + detail game

## 1. Ekstrak zip ke root project (folder `duality`)
Hanya file BARU, kecuali 2 file yang ditimpa: components/AppShell.tsx dan components/UserShell.tsx
(keduanya cuma ditambah tombol "Admin" di navbar untuk akun admin).

## 2. Edit manual 4 file kecil (tidak ditimpa supaya perubahanmu aman)

a) prisma/schema.prisma  -> di model Game, ubah baris itchUrl jadi opsional:
     itchUrl     String?    @db.VarChar(255)

b) next.config.ts -> di dalam `experimental`, tambahkan serverActions (upload gambar > 1 MB):
     experimental: {
       agentFeedback: true,
       serverActions: { bodySizeLimit: "20mb" },
     },

c) package.json -> di "scripts", tambahkan:
     "create-admin": "node scripts/create-admin.mjs"

d) .gitignore -> tambahkan baris di paling bawah (gambar upload tidak ikut ke GitHub):
     /uploads

## 3. Migrasi database (karena itchUrl jadi opsional)
     npx prisma migrate dev --name itch_url_optional

## 4. Buat akun admin (jalankan di folder project)
     npm run create-admin -- admin@duality.test "Admin12345!" "Admin Duality"

## 5. RESTART server (wajib, karena next.config.ts berubah)
     Ctrl+C lalu: npm run dev

## 6. Coba
- Login pakai akun admin -> otomatis ke /admin
- Categories -> tambah kategori  |  Games -> Add game (cover + maks 3 screenshot)
- Buka game dari home -> halaman /game/<slug>

Catatan
- Gambar disimpan di folder `uploads/` (root project) dan dilayani lewat route /uploads/...
  Kalau nanti dideploy ke hosting serverless (mis. Vercel), folder ini tidak permanen -> perlu storage eksternal.
- Link itch.io boleh kosong. Setelah user "Add to Library", tombol jadi "Play Now"
  (nonaktif kalau link belum diisi).
- Guest yang klik Add to Library / Save diarahkan ke /login lalu kembali ke game itu.
