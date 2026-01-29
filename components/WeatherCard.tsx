
import React from 'react';
import { WeatherDay } from '../types';
import { GeneratedIcon } from './GeneratedIcon';
import { CloudRain, Wind } from 'lucide-react';

interface WeatherCardProps {
  day: WeatherDay;
  location: string;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ day, location }) => {
  return (
    <div className="flex flex-col bg-slate-800/60 border border-blue-500/30 rounded-3xl p-6 backdrop-blur-xl hover:bg-slate-800/80 transition-all duration-300 group shadow-2xl">
      <h3 className="text-white font-black mb-4 border-b border-white/10 pb-3 text-xl uppercase tracking-tighter flex justify-between items-center">
        <span>{day.date}</span>
        <span className="text-blue-400 text-xs font-bold tracking-widest bg-blue-500/10 px-2 py-1 rounded">FASTCAST</span>
      </h3>

      <div className="w-full aspect-video mb-6 rounded-2xl overflow-hidden shadow-2xl group-hover:scale-[1.03] transition-transform duration-300">
        <GeneratedIcon condition={day.condition} location={location} />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-sm text-blue-300 font-bold uppercase tracking-widest mb-1">{day.condition}</p>
            <p className="text-5xl font-black text-white tracking-tighter">{day.temp}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-blue-500/10 rounded-2xl p-4 border border-blue-500/20 group-hover:bg-blue-500/20 transition-colors duration-200">
            <div className="flex items-center gap-2 mb-1">
              <CloudRain className="w-5 h-5 text-blue-300" strokeWidth={2} />
              <span className="text-[10px] text-blue-300 font-black uppercase tracking-widest">Pioggia</span>
            </div>
            <div className="text-xl font-black text-white">{day.rain}</div>
          </div>
          <div className="bg-cyan-500/10 rounded-2xl p-4 border border-cyan-500/20 group-hover:bg-cyan-500/20 transition-colors duration-200">
            <div className="flex items-center gap-2 mb-1">
              <Wind className="w-5 h-5 text-cyan-300" strokeWidth={2} />
              <span className="text-[10px] text-cyan-300 font-black uppercase tracking-widest">Vento</span>
            </div>
            <div className="text-xl font-black text-white">{day.wind}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
