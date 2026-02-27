/**
 * New Year Decoration Component
 * 
 * Festive Year of the Horse decorations for the Calendar App.
 * Features:
 * - Animated horse SVG icon
 * - Lantern decorations
 * - Red and gold color scheme (traditional Chinese New Year colors)
 * - Confetti animation effect
 * - Traditional Chinese New Year greeting
 */

import { useEffect, useState } from 'react';

const NewYearDecoration = () => {
  const [confetti, setConfetti] = useState<Array<{ id: number; x: number; y: number; color: string }>>([]);

  // Generate confetti on mount
  useEffect(() => {
    const colors = ['#FFD700', '#FF4500', '#FF0000', '#FFA500', '#FFFF00'];
    const newConfetti = [];
    
    for (let i = 0; i < 50; i++) {
      newConfetti.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    
    setConfetti(newConfetti);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-40 pointer-events-none overflow-hidden">
      {/* Red decorative background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-red-50 via-red-100/30 to-transparent h-32"></div>
      
      {/* Confetti */}
      {confetti.map((c) => (
        <div
          key={c.id}
          className="absolute w-2 h-2 rounded-full animate-bounce"
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            backgroundColor: c.color,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${2 + Math.random() * 2}s`
          }}
        />
      ))}

      {/* Lanterns */}
      <div className="absolute top-4 left-8 animate-swing">
        <svg width="60" height="80" viewBox="0 0 60 80">
          {/* Lantern body */}
          <ellipse cx="30" cy="40" rx="20" ry="25" fill="#FF4500" stroke="#FFD700" strokeWidth="2"/>
          {/* Lantern top */}
          <rect x="25" y="5" width="10" height="8" fill="#FFD700"/>
          {/* Lantern bottom */}
          <rect x="20" y="68" width="20" height="8" fill="#FFD700"/>
          {/* Tassel */}
          <path d="M 30 76 Q 25 85 20 90" stroke="#FFD700" strokeWidth="2" fill="none"/>
          <path d="M 30 76 Q 35 85 40 90" stroke="#FFD700" strokeWidth="2" fill="none"/>
          {/* Chinese character "福" (Fortune) */}
          <text x="30" y="48" textAnchor="middle" fill="#FFD700" fontSize="20" fontWeight="bold">福</text>
        </svg>
      </div>

      {/* Second lantern */}
      <div className="absolute top-4 right-8 animate-swing" style={{ animationDelay: '0.5s' }}>
        <svg width="60" height="80" viewBox="0 0 60 80">
          <ellipse cx="30" cy="40" rx="20" ry="25" fill="#FF0000" stroke="#FFD700" strokeWidth="2"/>
          <rect x="25" y="5" width="10" height="8" fill="#FFD700"/>
          <rect x="20" y="68" width="20" height="8" fill="#FFD700"/>
          <path d="M 30 76 Q 25 85 20 90" stroke="#FFD700" strokeWidth="2" fill="none"/>
          <path d="M 30 76 Q 35 85 40 90" stroke="#FFD700" strokeWidth="2" fill="none"/>
          <text x="30" y="48" textAnchor="middle" fill="#FFD700" fontSize="20" fontWeight="bold">春</text>
        </svg>
      </div>

      {/* Year of the Horse emblem */}
      <div className="absolute top-16 left-1/2 transform -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border-2 border-amber-400">
        {/* Horse SVG */}
        <svg width="50" height="50" viewBox="0 0 100 100" className="animate-gallop">
          {/* Horse body */}
          <ellipse cx="50" cy="60" rx="35" ry="25" fill="#8B4513"/>
          {/* Horse head */}
          <ellipse cx="80" cy="45" rx="20" ry="15" fill="#8B4513"/>
          {/* Horse neck */}
          <path d="M 75 55 Q 70 60 65 65" fill="#8B4513"/>
          {/* Horse legs */}
          <rect x="30" y="75" width="8" height="25" fill="#8B4513" rx="3"/>
          <rect x="50" y="75" width="8" height="25" fill="#8B4513" rx="3"/>
          <rect x="65" y="75" width="8" height="25" fill="#8B4513" rx="3"/>
          <rect x="75" y="75" width="8" height="25" fill="#8B4513" rx="3"/>
          {/* Horse tail */}
          <path d="M 15 55 Q 5 60 10 75 Q 15 65 20 75" stroke="#8B4513" strokeWidth="3" fill="none"/>
          {/* Horse mane */}
          <path d="M 70 35 Q 60 30 55 40 Q 65 35 70 40" stroke="#654321" strokeWidth="2" fill="none"/>
          {/* Horse eye */}
          <circle cx="90" cy="42" r="2" fill="#000"/>
          {/* Horse ear */}
          <path d="M 85 30 Q 82 25 80 30 Q 83 32 85 30" fill="#8B4513"/>
          {/* Year text */}
        </svg>
        <div className="text-center">
          <div className="text-lg font-bold text-red-600">Year of the Horse</div>
          <div className="text-sm text-amber-600">2026</div>
        </div>
      </div>

      {/* Greeting banner */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white px-8 py-3 rounded-lg shadow-xl">
        <span className="text-xl font-bold">🎉 新年快乐 🐎 Happy New Year! 🎉</span>
      </div>
    </div>
  );
};

export default NewYearDecoration;
