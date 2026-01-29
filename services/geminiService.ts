
import { WeatherData, PlaceInfo } from "../types";

const CIRCOLINO_COORDS = { lat: 45.3028, lon: 7.6944 };

const getDayName = (date: Date): string => {
  const days = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  return days[date.getDay()];
};

const formatDate = (date: Date): string => {
  return `${getDayName(date)} ${date.getDate()}`;
};

const getConditionFromCode = (code: number): string => {
  const conditions: Record<number, string> = {
    0: 'Sereno',
    1: 'Poco nuvoloso',
    2: 'Parzialmente nuvoloso',
    3: 'Nuvoloso',
    45: 'Nebbia',
    48: 'Nebbia',
    51: 'Pioggia leggera',
    53: 'Pioggia moderata',
    55: 'Pioggia forte',
    61: 'Pioggia debole',
    63: 'Pioggia',
    65: 'Pioggia forte',
    71: 'Neve leggera',
    73: 'Neve',
    75: 'Neve forte',
    80: 'Rovesci',
    81: 'Rovesci',
    82: 'Rovesci forti',
    95: 'Temporale',
    96: 'Temporale con grandine',
    99: 'Temporale forte',
  };
  return conditions[code] || 'Variabile';
};

const getWindDescription = (speed: number): string => {
  if (speed < 5) return 'Calma';
  if (speed < 15) return 'Brezza leggera';
  if (speed < 30) return 'Vento moderato';
  if (speed < 50) return 'Vento forte';
  return 'Vento tempestoso';
};

export const fetchWeatherWithSearch = async (location: string): Promise<WeatherData> => {
  try {
    const { lat, lon } = CIRCOLINO_COORDS;

    const currentRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`
    );
    const currentData = await currentRes.json();

    const forecastRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,pressure_msl_mean&timezone=auto&forecast_days=15`
    );
    const forecastData = await forecastRes.json();

    const currentCode = currentData.current.weather_code;
    const currentCondition = getConditionFromCode(currentCode);
    const windSpeed = currentData.current.wind_speed_10m || 0;

    const now = new Date();
    const hourlyData = currentData.hourly;
    const hourlyForecast = [];
    for (let i = 0; i < 12 && i < hourlyData.time.length; i++) {
      const time = new Date(hourlyData.time[i]);
      hourlyForecast.push({
        time: time.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
        temp: `${Math.round(hourlyData.temperature_2m[i])}°`,
        condition: getConditionFromCode(hourlyData.weather_code[i])
      });
    }

    const forecastDays = forecastData.daily;
    const forecast = [];
    for (let i = 0; i < 15; i++) {
      const date = new Date(forecastDays.time[i]);
      forecast.push({
        date: formatDate(date),
        condition: getConditionFromCode(forecastDays.weather_code[i]),
        temp: `${Math.round(forecastDays.temperature_2m_min[i])}°/${Math.round(forecastDays.temperature_2m_max[i])}°`,
        wind: getWindDescription(forecastDays.wind_speed_10m_max[i]),
        rain: forecastDays.precipitation_sum[i] > 0 ? `${forecastDays.precipitation_sum[i]}mm` : '0mm',
        pressure: `${Math.round(forecastDays.pressure_msl_mean[i])}hPa`,
        description: `Massima di ${Math.round(forecastDays.temperature_2m_max[i])}° e minima di ${Math.round(forecastDays.temperature_2m_min[i])}°, ${getConditionFromCode(forecastDays.weather_code[i]).toLowerCase()}.`
      });
    }

    const summary = `Al Circolino oggi abbiamo condizioni ${currentCondition.toLowerCase()} con temperatura di ${Math.round(currentData.current.temperature_2m)}°. Il vento soffia a ${windSpeed}km/h con una pressione di ${Math.round(currentData.current.pressure_msl)}hPa. Nei prossimi giorni si prevede un mix di condizioni, con temperature che oscilleranno tra i ${Math.round(forecastDays.temperature_2m_min[0])}° e i ${Math.round(forecastDays.temperature_2m_max[0])}°.`;

    return {
      current: {
        date: now.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        condition: currentCondition,
        temp: `${Math.round(currentData.current.temperature_2m)}°`,
        wind: `${windSpeed}km/h`,
        rain: `${currentData.current.relative_humidity_2m || 0}%`,
        pressure: `${Math.round(currentData.current.pressure_msl)}hPa`,
        description: `Oggi al Circolino: ${currentCondition.toLowerCase()} con ${Math.round(currentData.current.temperature_2m)}°, vento a ${windSpeed}km/h.`
      },
      forecast,
      hourly: hourlyForecast,
      summary,
      sources: [{ uri: 'https://open-meteo.com/', title: 'Open-Meteo Weather API' }]
    };
  } catch (error) {
    console.error("Errore fetch meteo:", error);
    throw new Error("Impossibile recuperare i dati meteo aggiornati.");
  }
};

export const fetchLocationDetails = async (location: string): Promise<PlaceInfo> => {
  return {
    name: "Il Circolino",
    address: "Via Della Chiesa 1bis, 10080 Pecco (TO), Italia",
    rating: 4.8,
    summary: `Il Circolino è il cuore pulsante della vita sociale di Pecco, piccolo paese in provincia di Torino. Un luogo di ritrovo accogliente e familiare dove la comunità si incontra per condividere momenti di convivialità. Che piova o che ci sia il sole, Il Circolino è sempre il posto giusto per trovare compagnia, buon umore e l'ospitalità tipica delle valli torinesi.`,
    sources: [
      { uri: 'https://www.openstreetmap.org/', title: 'OpenStreetMap' }
    ]
  };
};

export const generateWeatherSpeech = async (text: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT';
    utterance.rate = 0.6;
    utterance.pitch = 0.2;
    utterance.volume = 1;
    
    const voices = speechSynthesis.getVoices();
    const italianVoice = voices.find(v => v.lang.includes('it'));
    if (italianVoice) {
      utterance.voice = italianVoice;
    }
    
    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(new Error("Errore nella sintesi vocale: " + e.error));
    
    speechSynthesis.speak(utterance);
  });
};
