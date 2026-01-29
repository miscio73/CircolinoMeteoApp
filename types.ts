
export interface WeatherDay {
  date: string;
  condition: string;
  temp: string;
  wind: string;
  rain: string;
  pressure: string;
  description: string;
}

export interface HourlyForecast {
  time: string;
  temp: string;
  condition: string;
}

export interface WeatherData {
  current: WeatherDay;
  forecast: WeatherDay[];
  hourly: HourlyForecast[];
  summary: string;
  sources: { uri: string; title: string }[];
}

export interface PlaceInfo {
  name: string;
  address: string;
  rating?: number;
  summary: string;
  sources: { uri: string; title: string }[];
}
