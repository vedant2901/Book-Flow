import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', hoverGlow = 'purple', onClick, delay = 0 }) => {
  const glowClass = hoverGlow === 'purple' ? 'glow-border-purple' : 'glow-border-cyan';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, type: 'spring', stiffness: 120 }}
      whileHover={{ translateY: -2 }}
      onClick={onClick}
      className={`glass-card p-6 rounded-xl transition-all duration-300 ${onClick ? 'cursor-pointer' : ''} ${glowClass} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;