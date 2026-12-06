import { Sun, Leaf, CloudRain, Zap, Cloud, Wind, Waves, Moon, Orbit, Heart, Shield, CircleDashed, Flower2, Star, Sparkles } from 'lucide-react';
import { emotionList, type Mood } from '../game/emotions';
const icons={sun:Sun,leaf:Leaf,rain:CloudRain,zap:Zap,cloud:Cloud,wind:Wind,waves:Waves,moon:Moon,orbit:Orbit,heart:Heart,shield:Shield,circle:CircleDashed,flower:Flower2,star:Star,sparkles:Sparkles};
export function MoodIcon({mood,size=18}:{mood:Mood;size?:number}){const data=emotionList.find(e=>e.name===mood)!;const Icon=icons[data.icon];return <Icon size={size} strokeWidth={1.5}/>}
