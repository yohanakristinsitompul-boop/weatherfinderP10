# WeatherFinder - Aplikasi Pemantau Cuaca ☀️

Aplikasi pemantau cuaca fungsional berbasis React Native dan Expo yang mengintegrasikan Open-Meteo API tanpa menggunakan API Key.

## 🚀 Link Akses Resmi
- **Link Expo Snack:** [https://snack.expo.dev/@yohana06/weatherfinder-p10]

## ✨ Fitur Aplikasi (Sesuai Rubrik Penilaian)
### Level 1 - Fitur Wajib (Core)
- **Controlled TextInput:** Mengikat komponen input menggunakan `value` dan `onChangeText`.
- **Debounce Pencarian 500ms:** Mengoptimalkan request API menggunakan `setTimeout` dan `clearTimeout` agar tidak memicu request per huruf.
- **useEffect & Fetch 2-Langkah:** Melakukan pemanggilan berurutan dari Geocoding (Nama Kota → Koordinat) menuju Forecast (Koordinat → Cuaca).
- **Manajemen 4 Kondisi UI:** Berhasil menangani kondisi Kosong (hint), Loading (spinner), Error (pesan merah), dan Sukses (kartu cuaca).
- **AbortController:** Digunakan pada fungsi cleanup di `useEffect` untuk membatalkan request lama yang belum selesai.
- **Mapping Weathercode WMO:** Memetakan kode cuaca Open-Meteo ke bentuk label teks dan emoji (minimal 8 kode cuaca).
- **Komponen Minimal Lengkap:** Menampilkan nama kota, negara, suhu (°C), dan kondisi cuaca di layar.

### Level 2 - Fitur Pengembangan
- **Riwayat Pencarian (Documented History):** Menyimpan maksimal 5 kota terakhir di dalam state array dan menampilkannya dalam bentuk chip interaktif yang bisa di-tap untuk mencari ulang.
- **Indikator Siang/Malam:** Memanfaatkan field `is_day` dari API untuk mengubah tema warna background kartu cuaca secara dinamis antara mode siang dan malam.
- **Tombol Refresh:** Menyediakan tombol "Cari Ulang" untuk mengambil data cuaca terbaru pada kota yang sama tanpa perlu mengetik ulang.
- **Arah & Kecepatan Angin:** Menampilkan `windspeed` dan mengonversi `winddirection` derajat menjadi arah mata angin (U/TL/T/TG/S/BD/B/BL) sesuai rumus konversi dari dosen.

## 📦 Petunjuk Menjalankan Proyek (Setup)
1. Buka aplikasi **Expo Go** pada ponsel fisik Anda.
2. Jika menggunakan komputer lokal, jalankan perintah `npx expo start` di terminal, lalu pindai kode QR yang muncul menggunakan HP Anda.
3. Alternatif lain, Anda bisa langsung mencoba interaksi aplikasinya melalui tautan **Expo Snack** yang tertera di atas.

## 📸 Dokumentasi Pengujian (HP Fisik)
- **Kondisi Kosong:**<img width="1080" height="2400" alt="WhatsApp Image 2026-06-06 at 01 10 04" src="https://github.com/user-attachments/assets/49409ab7-71e4-42bf-9511-a7c9dc464043" />
 - **Kondisi Loading:**<img width="1080" height="2400" alt="WhatsApp Image 2026-06-06 at 01 10 04" src="https://github.com/user-attachments/assets/9b0bbc59-c9a9-4b15-a2a5-7d9ab1050795" />
 - **Kondisi Sukses:**<img width="720" height="1600" alt="WhatsApp Image 2026-06-06 at 01 10 04" src="https://github.com/user-attachments/assets/7a1592fa-a867-4a61-9d73-0c347933abd4" />
 - **Kondisi Error:** <img width="720" height="1600" alt="WhatsApp Image 2026-06-06 at 01 10 05" src="https://github.com/user-attachments/assets/1dda11fe-4803-44bf-bdd3-980660b9b10a" />
```
