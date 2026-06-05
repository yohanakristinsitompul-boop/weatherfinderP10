import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, ActivityIndicator, 
  TouchableOpacity, SafeAreaView, Keyboard 
} from 'react-native';

export default function App() {
  // --- 1. STATE MANAGEMENT ---
  const [searchInput, setSearchInput] = useState('');
  const [debouncedInput, setDebouncedInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [uiState, setUiState] = useState('KOSONG'); // KOSONG, LOADING, ERROR, SUKSES
  const [errorMessage, setErrorMessage] = useState('');
  
  // State untuk Fitur Riwayat Pencarian (Maksimal 5 kota)
  const [history, setHistory] = useState(['Kota Bandung', 'Babakanbandung', 'Kota Surabaya', 'Medan', 'Bandung']);

  // --- 2. LOGIKA DEBOUNCE (500ms) ---
  useEffect(() => {
    if (!searchInput.trim()) {
      setDebouncedInput('');
      setUiState('KOSONG');
      setWeatherData(null);
      return;
    }

    const handler = setTimeout(() => {
      setDebouncedInput(searchInput);
    }, 500);

    return () => clearTimeout(handler); 
  }, [searchInput]);

  // --- 3. MAPPING WEATHERCODE WMO (Minimal 8 Kode) ---
  const mapWeather = (code) => {
    const codes = {
      0: { label: 'Cerah', emoji: '☀️' },
      1: { label: 'Sebagian Berawan', emoji: '🌤️' },
      3: { label: 'Mendung', emoji: '☁️' },
      45: { label: 'Kabut', emoji: '🌫️' },
      51: { label: 'Gerimis', emoji: '🌧️' },
      61: { label: 'Hujan Ringan', emoji: '🌦️' },
      80: { label: 'Hujan Deras', emoji: '🌧️' },
      95: { label: 'Badai Petir', emoji: '⚡' },
    };
    return codes[code] || { label: 'Tidak Diketahui', emoji: '🌍' };
  };

  // --- 4. FUNGSI TAMBAH RIWAYAT (Maksimal 5 Unik) ---
  const addToHistory = (cityName) => {
    if (!cityName) return;
    setHistory((prevHistory) => {
      // Hapus jika kota sudah ada di list sebelumnya (agar tidak duplikat)
      const filtered = prevHistory.filter(item => item.toLowerCase() !== cityName.toLowerCase());
      // Tambah di paling depan, lalu potong agar maksimal hanya 5 item
      return [cityName, ...filtered].slice(0, 5);
    });
  };

  // --- 5. FETCH DATA 2-LANGKAH (Geocoding -> Forecast) ---
  const fetchWeather = async (targetCity, signal) => {
    const query = targetCity || debouncedInput;
    if (!query) return;

    setUiState('LOADING');
    try {
      // Langkah A: Geocoding
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=id`;
      const geoRes = await fetch(geoUrl, { signal });
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setErrorMessage('Kota tidak ditemukan. Coba nama lain.');
        setUiState('ERROR');
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Langkah B: Forecast (Ambil Cuaca + is_day + windspeed & winddirection)
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
      const weatherRes = await fetch(weatherUrl, { signal });
      const weatherDataRaw = await weatherRes.json();

      if (!weatherDataRaw.current_weather) {
        setErrorMessage('Gagal memuat data cuaca.');
        setUiState('ERROR');
        return;
      }

      const { temperature, weathercode, is_day, windspeed, winddirection } = weatherDataRaw.current_weather;

      // Konversi Derajat Angin ke Mata Angin (Ketentuan Tips & Anti-Stuck Dosen)
      const windDirectionsArr = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
      const textDirection = windDirectionsArr[Math.round(winddirection / 45) % 8];

      setWeatherData({ 
        name, 
        country, 
        temp: temperature, 
        code: weathercode, 
        isDay: is_day,
        windSpd: windspeed,
        windDir: textDirection
      });
      
      // Masukkan ke riwayat pencarian setelah sukses fetch
      addToHistory(name);
      setUiState('SUKSES');
    } catch (err) {
      if (err.name !== 'AbortError') {
        setErrorMessage('Terjadi kesalahan jaringan. Periksa koneksi internetmu!');
        setUiState('ERROR');
      }
    }
  };

  // --- 6. EFFECT UNTUK OTOMATIS FETCH SAAT KETIK (DEBOUNCE) ---
  useEffect(() => {
    const controller = new AbortController();
    if (debouncedInput) {
      fetchWeather(debouncedInput, controller.signal);
    }
    return () => controller.abort(); 
  }, [debouncedInput]);

  // --- 7. FUNGSI SAAT RIWAYAT (CHIP) DI-TAP ---
  const handleHistoryTap = (cityName) => {
    setSearchInput(cityName); // Ubah teks di input field
    fetchWeather(cityName);   // Langsung fetch kota tersebut
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Judul Aplikasi dengan Logo Matahari */}
      <View style={styles.titleContainer}>
        <Text style={styles.header}>☀️ WeatherFinder</Text>
      </View>
      
      {/* Controlled Input */}
      <TextInput
        style={styles.input}
        placeholder="Cari Kota..."
        value={searchInput}
        onChangeText={(text) => setSearchInput(text)}
      />

      {/* --- FITUR LEVEL 2: DOCUMENTED HISTORY --- */}
      <View style={styles.historyContainer}>
        <Text style={styles.historyTitle}>Documented History:</Text>
        <View style={styles.chipsWrapper}>
          {history.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.chip} 
              onPress={() => handleHistoryTap(item)}
            >
              <Text style={styles.chipText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* --- TAMPILAN KONDISI TERCANTUM (KOSONG, LOADING, ERROR, SUKSES) --- */}
      <View style={styles.content}>
        {uiState === 'KOSONG' && (
          <Text style={styles.info}>Silakan masukkan nama kota untuk melihat cuaca.</Text>
        )}
        
        {uiState === 'LOADING' && (
          <ActivityIndicator size="large" color="#007aff" />
        )}

        {uiState === 'ERROR' && (
          <View style={styles.errorCard}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {uiState === 'SUKSES' && weatherData && (
          <View style={[
            styles.card, 
            { backgroundColor: weatherData.isDay === 1 ? '#e6f7ff' : '#2c3e50' }
          ]}>
            <Text style={[styles.city, { color: weatherData.isDay === 1 ? '#000' : '#fff' }]}>
              {weatherData.name}, {weatherData.country}
            </Text>
            <Text style={styles.emoji}>{mapWeather(weatherData.code).emoji}</Text>
            <Text style={[styles.temp, { color: weatherData.isDay === 1 ? '#000' : '#fff' }]}>
              {weatherData.temp}°C
            </Text>
            <Text style={[styles.desc, { color: weatherData.isDay === 1 ? '#555' : '#ccc' }]}>
              {mapWeather(weatherData.code).label} ({weatherData.isDay === 1 ? 'Siang' : 'Malam'})
            </Text>
            
            {/* Informasi Angin Tambahan */}
            <Text style={[styles.windText, { color: weatherData.isDay === 1 ? '#666' : '#bbb' }]}>
              💨 Angin: {weatherData.windSpd} km/h (Arah: {weatherData.windDir})
            </Text>

            {/* Tombol Cari Ulang / Refresh */}
            <TouchableOpacity style={styles.btn} onPress={() => fetchWeather(searchInput)}>
              <Text style={styles.btnText}>🔄 Cari Ulang</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

// --- STYLING (DISESUAIKAN PERSIS DENGAN UI GAMBAR DOSEN) ---
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f7fb', 
    paddingHorizontal: 20,
    paddingTop: 50
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  header: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#333'
  },
  input: { 
    backgroundColor: '#FFF', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    borderRadius: 30, 
    borderWidth: 1, 
    borderColor: '#e0e0e0',
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  historyContainer: {
    marginTop: 15,
    marginBottom: 10,
  },
  historyTitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#e8ecf3',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    color: '#4a5568',
    fontSize: 13,
    fontWeight: '500',
  },
  content: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginTop: 20,
  },
  info: { 
    fontSize: 15, 
    color: '#888',
    textAlign: 'center'
  },
  errorCard: {
    backgroundColor: '#ffebe9',
    borderWidth: 1,
    borderColor: '#ffc1bd',
    borderRadius: 16,
    padding: 25,
    width: '100%',
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  errorText: { 
    color: '#ff3b30', 
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: { 
    padding: 25, 
    borderRadius: 20, 
    alignItems: 'center', 
    width: '100%', 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  city: { 
    fontSize: 22, 
    fontWeight: 'bold' 
  },
  emoji: { 
    fontSize: 75, 
    marginVertical: 10 
  },
  temp: { 
    fontSize: 44, 
    fontWeight: 'bold' 
  },
  desc: { 
    fontSize: 16, 
    fontWeight: '500',
    marginBottom: 5
  },
  windText: {
    fontSize: 14,
    marginBottom: 15,
    fontWeight: '500',
  },
  btn: { 
    backgroundColor: '#007aff', 
    paddingVertical: 10, 
    paddingHorizontal: 20, 
    borderRadius: 20 
  },
  btnText: { 
    color: '#FFF', 
    fontWeight: 'bold',
    fontSize: 14,
  }
});