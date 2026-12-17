import React, {useState} from 'react';

interface AppIconProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-11 h-11 rounded-xl',
  lg: 'w-16 h-16 rounded-2xl',
  xl: 'w-24 h-24 rounded-3xl',
};

export const AppIcon: React.FC<AppIconProps> = ({size = 'md', className = ''}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden shrink-0 bg-[#04231d] border border-amber-500/30 shadow-sm flex items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgError ? (
        <img
          src="/src/assets/images/mulla_smael_icon_1797506661107.jpg"
          alt="Mulla smael IS Geometric App Icon"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <svg viewBox="0 0 100 100" className="w-full h-full p-2" aria-label="Mulla smael IS Logo">
          <rect x="14" y="14" width="72" height="72" rx="12" fill="none" stroke="#d4a853" strokeWidth="3" />
          <polygon points="50,8 92,50 50,92 8,50" fill="none" stroke="#d4a853" strokeWidth="2.5" />
          <text
            x="50"
            y="60"
            textAnchor="middle"
            fill="#e8c77b"
            fontSize="34"
            fontWeight="700"
            fontFamily="serif"
          >
            IS
          </text>
        </svg>
      )}
    </div>
  );
};
