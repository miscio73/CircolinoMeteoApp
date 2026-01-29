
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchWeatherWithSearch, fetchLocationDetails, generateWeatherSpeech } from './services/geminiService';
import { WeatherData, PlaceInfo } from './types';
import { GeneratedIcon } from './components/GeneratedIcon';
import { WeatherCard } from './components/WeatherCard';
import { Wind, CloudRain, Gauge, MapPin, Volume2, VolumeX, RefreshCw, Clock, Sun, Cloud, CloudLightning, Snowflake, CloudFog, CloudSun, Cloudy } from 'lucide-react';

// Component for dynamic background effects
const DynamicBackground = ({ condition }: { condition?: string }) => {
  const c = condition?.toLowerCase() || '';

  let bgStyles = "bg-slate-950";
  let effects: React.ReactNode = null;

  if (c.includes('sole') || c.includes('sereno') || c.includes('chiaro')) {
    bgStyles = "bg-gradient-to-br from-blue-900 via-slate-950 to-amber-900/20";
    effects = (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-400/10 rounded-full blur-[120px] animate-pulse"></div>
      </div>
    );
  } else if (c.includes('pioggia') || c.includes('rovesci') || c.includes('temporale')) {
    bgStyles = "bg-gradient-to-b from-slate-900 via-blue-950 to-slate-950";
    effects = (
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="rain-container absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="rain-drop absolute bg-blue-400 w-px h-8" style={{
              left: `${Math.random() * 100}%`,
              animationDuration: `${0.5 + Math.random()}s`,
              animationDelay: `${Math.random()}s`,
              opacity: Math.random()
            }}></div>
          ))}
        </div>
      </div>
    );
  } else if (c.includes('nuvolo') || c.includes('coperto')) {
    bgStyles = "bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950";
    effects = (
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-[20%] left-[10%] w-64 h-32 bg-slate-400/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-[30%] right-[20%] w-96 h-48 bg-slate-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 transition-colors duration-1000 ${bgStyles}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]"></div>
      {effects}
      <style>{`
        @keyframes fall {
          from { transform: translateY(-100px); }
          to { transform: translateY(100vh); }
        }
        .rain-drop {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
};

export default function App() {
  const [city, setCity] = useState("Il Circolino, Via Della Chiesa 1bis, 10080 Pecco (TO), Italia");
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [placeInfo, setPlaceInfo] = useState<PlaceInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAutoPlayedRef = useRef(false);

  const handleToggleSpeech = useCallback(async () => {
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!weatherData?.summary) return;

    try {
      setIsSpeaking(true);

      const speechText = `Live dal Circolino. ${weatherData.summary}. In tutti i casi e qualsiasi tempo faccia, al Circolino saremo sempre pronti ad accogliervi con il sorriso.`;

      await generateWeatherSpeech(speechText);
    } catch (err) {
      console.error("Speech error:", err);
    } finally {
      setIsSpeaking(false);
    }
  }, [isSpeaking, weatherData?.summary]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [weather, place] = await Promise.all([
        fetchWeatherWithSearch(city),
        fetchLocationDetails(city)
      ]);
      setWeatherData(weather);
      setPlaceInfo(place);
    } catch (err: any) {
      setError(err.message || "Errore nel caricamento.");
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    loadData();
    return () => {
      speechSynthesis.cancel();
    };
  }, [loadData]);

  useEffect(() => {
    if (weatherData && !loading && !hasAutoPlayedRef.current) {
      hasAutoPlayedRef.current = true;
      handleToggleSpeech();
    }
  }, [weatherData, loading, handleToggleSpeech]);

  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-blue-500/30 overflow-x-hidden">
      <DynamicBackground condition={weatherData?.current.condition} />

      <div className="relative max-w-7xl mx-auto px-4 py-8 space-y-12">

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/10 pb-8">
          <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-white mb-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-300 to-white">
                Circolino Meteo APP V.1.0
              </span>
            </h1>
            <p className="text-blue-400 font-black text-sm tracking-[0.3em] uppercase flex items-center gap-2 justify-center md:justify-start">
              <span className="w-8 h-px bg-blue-500/50"></span>
              METEO CIRCOLINO - Made By Miscio
              <span className="w-8 h-px bg-blue-500/50"></span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Oggi è</span>
              <span className="text-lg font-black text-white">{new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
            </div>
            <button
              onClick={() => {
                hasAutoPlayedRef.current = true;
                loadData();
              }}
              disabled={loading}
              aria-label="Aggiorna previsioni meteo"
              className="group relative p-1 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 hover:scale-105 active:scale-95 transition-all duration-200 shadow-2xl shadow-blue-500/20 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <div className="bg-slate-900 rounded-[14px] px-6 py-3 flex items-center gap-3 group-hover:bg-transparent transition-colors duration-200">
                <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-300'}`} strokeWidth={2.5} />
                <span className="text-sm font-black uppercase tracking-widest">{loading ? '...' : 'Aggiorna'}</span>
              </div>
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-red-500/20 border border-red-500/40 text-red-100 p-8 rounded-3xl text-center shadow-2xl backdrop-blur-md">
            <p className="text-2xl font-black mb-2 tracking-tighter">Attenzione</p>
            <p className="opacity-80">{error}</p>
            <button onClick={() => loadData()} className="mt-6 font-black uppercase tracking-widest bg-white/10 px-8 py-3 rounded-2xl hover:bg-white/20 transition-all border border-white/10">Riprova</button>
          </div>
        )}

        {loading && !weatherData && (
          <div className="flex flex-col items-center justify-center py-40 space-y-8">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-8 border-blue-500/10 rounded-full"></div>
              <div className="absolute inset-0 border-8 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-4 border-4 border-cyan-400/20 border-b-transparent rounded-full animate-[spin_1.5s_linear_infinite_reverse]"></div>
            </div>
            <div className="text-center">
              <p className="text-3xl font-black text-white mb-2 tracking-tighter">Analisi in corso...</p>
              <p className="text-blue-400 font-bold uppercase tracking-widest text-xs">Connessione ai satelliti per Il Circolino</p>
            </div>
          </div>
        )}

        {weatherData && (
          <div className="space-y-16 animate-[fadeIn_0.8s_ease-out]">

            {/* Hero Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 h-[400px] lg:h-auto">
                <GeneratedIcon condition={weatherData.current.condition} location={city} />
              </div>

              <div className="lg:col-span-7 bg-slate-800/40 backdrop-blur-3xl border border-white/10 rounded-[40px] p-10 flex flex-col justify-between shadow-[0_32px_64px_-12px_rgba(0,0,0,0.6)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[120px] rounded-full"></div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-sm text-blue-400 font-black uppercase tracking-[0.2em] mb-1">Live dal Circolino</h2>
                      <p className="text-slate-400 font-bold">{weatherData.current.date}</p>
                    </div>
                    <div className="bg-green-500/20 text-green-400 text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest border border-green-500/30 flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      Attivo
                    </div>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-6 mb-10">
                    <span className="text-8xl md:text-[10rem] font-black text-white tracking-tighter leading-none drop-shadow-2xl">
                      {weatherData.current.temp}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-3xl md:text-5xl text-cyan-300 font-black uppercase tracking-tighter italic">
                        {weatherData.current.condition}
                      </span>
                      <span className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-2 italic">Situazione Attuale</span>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 mb-10">
                    <p className="text-white italic leading-relaxed text-2xl font-bold tracking-tight">
                      "{weatherData.current.description}"
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Vento", value: weatherData.current.wind, Icon: Wind, color: "text-blue-400" },
                      { label: "Pioggia", value: weatherData.current.rain, Icon: CloudRain, color: "text-cyan-400" },
                      { label: "Pressione", value: weatherData.current.pressure, Icon: Gauge, color: "text-slate-400" },
                      { label: "Loc.", value: "Il Circolino", Icon: MapPin, color: "text-red-400" }
                    ].map((stat, i) => (
                      <div key={i} className="bg-slate-900/60 rounded-[28px] p-5 border border-white/5 hover:border-blue-500/30 transition-all duration-200 group/item">
                        <stat.Icon className={`w-6 h-6 mb-2 ${stat.color}`} strokeWidth={2} />
                        <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">{stat.label}</div>
                        <div className="text-lg font-black text-white tracking-tight">{stat.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Hourly Forecast - HIGH VISIBILITY */}
            {weatherData.hourly && weatherData.hourly.length > 0 && (
              <section className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-cyan-500/5 to-blue-600/10 blur-[80px] rounded-full"></div>
                <div className="relative bg-gradient-to-br from-slate-800/80 via-slate-900/80 to-slate-950/80 backdrop-blur-2xl rounded-[32px] p-8 border border-white/10 shadow-2xl overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-white flex items-center gap-3 tracking-tighter uppercase">
                      <Clock className="w-6 h-6 text-blue-400" strokeWidth={2.5} />
                      Prossime Ore al Circolino
                    </h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      Live
                    </div>
                  </div>
                  <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide snap-x">
                    {weatherData.hourly.map((h, i) => (
                      <div key={i} className="flex-shrink-0 w-28 bg-white/5 border border-white/10 rounded-2xl p-4 text-center snap-start hover:bg-gradient-to-b hover:from-blue-500/20 hover:to-cyan-500/10 hover:border-blue-500/30 transition-all duration-300 group/hour">
                        <p className="text-xs text-slate-400 font-bold mb-3 uppercase tracking-wider group-hover/hour:text-blue-300 transition-colors">{h.time}</p>
                        <div className="mb-3 transform group-hover/hour:scale-125 transition-transform duration-300">
                          {getIconForCondition(h.condition)}
                        </div>
                        <p className="text-2xl font-black text-white tracking-tighter mb-1">{h.temp}</p>
                        <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest truncate">{h.condition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Daily Forecast - 7 DAYS */}
            <div>
              <h2 className="text-3xl font-black text-white mb-10 flex items-center gap-4 tracking-tighter uppercase">
                <span className="w-3 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.4)]"></span>
                Previsioni Prossimi 7 Giorni
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {weatherData.forecast.slice(0, 7).map((day, idx) => (
                  <WeatherCard key={idx} day={day} location={city} />
                ))}
              </div>
            </div>

            {/* Analysis & Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-12 border-t border-white/10">
              <div className="bg-slate-800/30 backdrop-blur-xl rounded-[40px] p-10 border border-white/10 flex flex-col shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 blur-3xl"></div>
                <div className="flex justify-between items-center mb-8 relative z-10">
                  <h3 className="text-2xl font-black text-white flex items-center gap-4 tracking-tighter uppercase">
                    <div className="p-3 bg-blue-500/20 rounded-2xl shadow-xl">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    Analisi Meteo
                  </h3>
                  <button
                    onClick={handleToggleSpeech}
                    aria-label={isSpeaking ? "Ferma narrazione audio" : "Ascolta narrazione audio"}
                    className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black uppercase tracking-widest transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800 ${isSpeaking ? 'bg-red-500/30 text-red-200 border border-red-500/50 scale-105 focus-visible:ring-red-400' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/40 focus-visible:ring-blue-400'}`}
                  >
                    {isSpeaking ? (
                      <>
                        <span className="flex gap-1.5 items-end h-4 motion-reduce:hidden">
                          <span className="w-1 bg-red-400 animate-[h-pulse_0.8s_ease-in-out_infinite]"></span>
                          <span className="w-1 bg-red-400 animate-[h-pulse_1s_ease-in-out_infinite_delay-150]"></span>
                          <span className="w-1 bg-red-400 animate-[h-pulse_1.2s_ease-in-out_infinite_delay-300]"></span>
                        </span>
                        <VolumeX className="h-5 w-5 hidden motion-reduce:block" strokeWidth={2} />
                        <span className="text-xs">Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-5 w-5" strokeWidth={2} />
                        <span className="text-xs">Ascolta</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="prose prose-invert prose-lg max-w-none text-slate-200/90 leading-relaxed font-medium">
                  {weatherData.summary}
                </div>
                <style>{`
                        @keyframes h-pulse {
                            0%, 100% { height: 4px; }
                            50% { height: 16px; }
                        }
                    `}</style>
              </div>

              <div className="bg-slate-800/30 backdrop-blur-xl rounded-[40px] p-10 border border-white/10 shadow-2xl relative overflow-hidden">
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl"></div>
                <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4 tracking-tighter uppercase relative z-10">
                  <div className="p-3 bg-cyan-500/20 rounded-2xl shadow-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  Il Circolino: Info
                </h3>
                {placeInfo ? (
                  <>
                    <div className="prose prose-invert prose-lg max-w-none text-slate-200/90 leading-relaxed mb-10 font-medium">
                      {placeInfo.summary}
                    </div>
                    <div className="h-64 w-full bg-slate-950/80 rounded-[32px] flex flex-col items-center justify-center border border-white/10 overflow-hidden relative group shadow-inner">
                      <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-10"></div>
                      <div className="z-10 text-center space-y-4">
                        <p className="text-slate-400 text-xs font-black tracking-widest uppercase">Pecco, Via della Chiesa 1bis</p>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Il Circolino, Via Della Chiesa 1bis, Pecco")}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Apri la mappa di Il Circolino su Google Maps"
                          className="inline-block bg-white text-slate-950 px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                        >
                          Mappa Strategica
                        </a>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-slate-500 font-black italic py-16 text-center animate-pulse">CARICAMENTO TERRITORIO...</div>
                )}
              </div>
            </div>

          </div>
        )}

        <footer className="text-center py-16 border-t border-white/10 mt-20">
          <div className="flex justify-center gap-4 mb-6 opacity-30">
            <div className="w-2 h-2 bg-white rounded-full"></div>
            <div className="w-2 h-2 bg-white rounded-full"></div>
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-[10px] mb-2">Powered by Open-Meteo API</p>
          <p className="text-slate-400 font-bold text-xs">&copy; {new Date().getFullYear()} Il Circolino Meteo AI • Eccellenza a Pecco (TO)</p>
        </footer>
      </div>
    </div>
  );
}

function getEmojiForCondition(condition: string) {
  const c = condition.toLowerCase();
  if (c.includes('sole') || c.includes('sereno')) return '☀️';
  if (c.includes('partly') || c.includes('poco nuv')) return '⛅';
  if (c.includes('nuvolo') || c.includes('coperto')) return '☁️';
  if (c.includes('pioggia') || c.includes('rovesci')) return '🌧️';
  if (c.includes('temporale')) return '⛈️';
  if (c.includes('neve')) return '❄️';
  if (c.includes('nebbia') || c.includes('foschia')) return '🌫️';
  return '🌡️';
}

function getIconForCondition(condition: string) {
  const c = condition.toLowerCase();
  if (c.includes('sole') || c.includes('sereno')) {
    return <Sun className="w-8 h-8 text-amber-400" strokeWidth={1.5} />;
  }
  if (c.includes('poco nuv') || c.includes('partly')) {
    return <CloudSun className="w-8 h-8 text-yellow-400" strokeWidth={1.5} />;
  }
  if (c.includes('nuvolo') || c.includes('coperto')) {
    return <Cloudy className="w-8 h-8 text-slate-400" strokeWidth={1.5} />;
  }
  if (c.includes('pioggia') || c.includes('rovesci')) {
    return <CloudRain className="w-8 h-8 text-blue-400" strokeWidth={1.5} />;
  }
  if (c.includes('temporale')) {
    return <CloudLightning className="w-8 h-8 text-purple-400" strokeWidth={1.5} />;
  }
  if (c.includes('neve')) {
    return <Snowflake className="w-8 h-8 text-cyan-300" strokeWidth={1.5} />;
  }
  if (c.includes('nebbia') || c.includes('foschia')) {
    return <CloudFog className="w-8 h-8 text-slate-400" strokeWidth={1.5} />;
  }
  return <Cloud className="w-8 h-8 text-blue-400" strokeWidth={1.5} />;
}
