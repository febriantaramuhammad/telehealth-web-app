# 🧪 Testing Workflow - TeleCare

## Prasyarat Testing
1. Browser modern (Chrome 90+, Firefox 88+, Edge 90+)
2. LocalStorage enabled
3. JavaScript enabled
4. Camera & microphone access (untuk telehealth)

## 🚀 Quick Test Flow

### 1. First Run
```bash
# Buka index.html di browser
# Cek console untuk error
# Klik "Debug" button jika ada (bottom-left)

# Authentication Test :
1. Klik "Daftar Gratis"
2. Isi form registrasi
   - Nama: Test User
   - Email: test@example.com
   - Password: Test1234
   - Role: Tenaga Medis
3. Submit dan tunggu redirect ke dashboard
4. Logout dan coba login dengan credentials yang sama

# Dashboard Test :
1. Login sebagai admin:
   Email: admin@medicare.ai
   Password: admin123

2. Test fitur:
   - Klik menu berbeda (Pasien, Penjadwalan, dll)
   - Test sidebar collapse di mobile
   - Test search functionality
   - Test logout

# Module Testing :
1. Pasien Module:
   - Tambah pasien baru
   - Edit pasien
   - Hapus pasien
   - Cari pasien

2. Penjadwalan:
   - Buat janji baru
   - Edit janji
   - Batalkan janji
   - Lihat kalender

3. Telehealth (Demo):
   - Start session (video simulated)
   - Test chat
   - End session