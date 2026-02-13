import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export const Confetti: React.FC = () => {
  const [pieces, setPieces] = useState<{ id: number; x: number; color: string }[]>([]);

  useEffect(() => {
    const colors = ['#6366f1', '#14b8a6', '#f59e0b', '#ec4899'];
    const newPieces = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    setPieces(newPieces);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{ y: -20, opacity: 1 }}
          animate={{ y: window.innerHeight + 20, rotate: 360 }}
          transition={{ duration: Math.random() * 2 + 1, ease: 'linear' }}
          className="absolute w-3 h-3 rounded-full"
          style={{ left: `${piece.x}%`, backgroundColor: piece.color }}
        />
      ))}
    </div>
  );
};