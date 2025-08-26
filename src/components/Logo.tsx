import React, { useState } from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  showText = true, 
  size = 'md' 
}) => {
  const [imageError, setImageError] = useState(false);
  
  const logoSizes = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const fallbackSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  };

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {!imageError ? (
        <img 
          src="/images/larguer-les-amar-logo.png" 
          alt="Larguer Les Amar Logo" 
          className={`${logoSizes[size]} object-contain`}
          onError={() => setImageError(true)}
        />
      ) : (
        <div className={`${logoSizes[size]} flex items-center justify-center bg-primary-600 rounded-full`}>
          <span className={`${fallbackSizes[size]} text-white`}>🌊</span>
        </div>
      )}
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold text-primary-600 ${textSizes[size]} leading-tight uppercase tracking-wide`}>
            LARGUER LES AMAR
          </span>
          <span className="text-xs text-primary-500 uppercase tracking-wider">
            Aquariophilie
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
