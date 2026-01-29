
import React from 'react';
import { Sun, CloudSun, Cloud, CloudRain, CloudLightning, Snowflake, CloudFog, Thermometer } from 'lucide-react';

interface GeneratedIconProps {
  condition: string;
  location: string;
}

const getIconData = (condition: string) => {
  const c = condition.toLowerCase();
  
  if (c.includes('sun') || c.includes('sole') || c.includes('sereno') || c.includes('clear')) {
    return { 
      Icon: Sun, 
      className: 'animate-[spin_20s_linear_infinite]', 
      bg: 'from-orange-500/30 to-yellow-500/30',
      label: 'Sole - Cielo sereno'
    };
  }
  if (c.includes('poco nuvolo') || c.includes('partly')) {
     return { 
      Icon: CloudSun, 
      className: 'animate-pulse', 
      bg: 'from-blue-500/20 to-yellow-500/20',
      label: 'Parzialmente nuvoloso'
    };
  }
  if (c.includes('nuvolo') || c.includes('coperto') || c.includes('cloud')) {
    return { 
      Icon: Cloud, 
      className: 'animate-float', 
      bg: 'from-slate-500/30 to-gray-500/30',
      label: 'Nuvoloso'
    };
  }
  if (c.includes('pioggia') || c.includes('rain') || c.includes('rovesci')) {
    return { 
      Icon: CloudRain, 
      className: 'animate-bounce', 
      bg: 'from-blue-800/30 to-blue-500/30',
      label: 'Pioggia'
    };
  }
  if (c.includes('temporale') || c.includes('storm')) {
    return { 
      Icon: CloudLightning, 
      className: 'animate-pulse', 
      bg: 'from-purple-900/30 to-slate-900/30',
      label: 'Temporale'
    };
  }
  if (c.includes('neve') || c.includes('snow')) {
    return { 
      Icon: Snowflake, 
      className: 'animate-spin-slow', 
      bg: 'from-cyan-100/30 to-blue-100/20',
      label: 'Neve'
    };
  }
  if (c.includes('nebbia') || c.includes('foschia') || c.includes('fog')) {
    return { 
      Icon: CloudFog, 
      className: 'animate-float', 
      bg: 'from-slate-400/30 to-slate-600/30',
      label: 'Nebbia'
    };
  }
  
  return { 
    Icon: Thermometer, 
    className: 'animate-float', 
    bg: 'from-blue-500/10 to-slate-500/10',
    label: 'Condizioni meteo'
  };
};

export const GeneratedIcon: React.FC<GeneratedIconProps> = ({ condition }) => {
  const { Icon, className, bg, label } = getIconData(condition);

  return (
    <div 
      className={`relative w-full h-full flex items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br ${bg} border border-white/10 backdrop-blur-xl shadow-inner group transition-all duration-700`}
      role="img"
      aria-label={label}
    >
      <Icon 
        className={`w-32 h-32 md:w-44 md:h-44 text-white/90 filter drop-shadow-[0_25px_25px_rgba(0,0,0,0.5)] transition-transform duration-1000 ${className}`}
        strokeWidth={1.5}
      />
      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none"></div>
    </div>
  );
};
