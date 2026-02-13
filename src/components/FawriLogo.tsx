import logoImage from 'figma:asset/831b7a28646f1c6cb445f4e6ca461cd334996377.png';

interface FawriLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  className?: string;
  variant?: 'default' | 'minimal' | 'icon-only';
}

export function FawriLogo({ size = 'md', className = '', variant = 'default' }: FawriLogoProps) {
  const sizeClasses = {
    xs: variant === 'icon-only' ? 'h-8 w-8' : 'h-8',
    sm: variant === 'icon-only' ? 'h-12 w-12' : 'h-12',
    md: variant === 'icon-only' ? 'h-16 w-16' : 'h-16', 
    lg: variant === 'icon-only' ? 'h-20 w-20' : 'h-20',
    xl: variant === 'icon-only' ? 'h-24 w-24' : 'h-24',
    '2xl': variant === 'icon-only' ? 'h-32 w-32' : 'h-32',
    '3xl': variant === 'icon-only' ? 'h-40 w-40' : 'h-40'
  };

  const imgSizeClasses = {
    xs: 'h-8',
    sm: 'h-12',
    md: 'h-16',
    lg: 'h-20', 
    xl: 'h-24',
    '2xl': 'h-32',
    '3xl': 'h-40'
  };

  if (variant === 'minimal' || variant === 'icon-only') {
    return (
      <div className={`${className} fawri-logo-glow flex items-center justify-center relative group transition-all duration-300 hover:scale-105`}>
        <img
          src={logoImage}
          alt="فوري FAWRI Logo"
          className={`${imgSizeClasses[size]} w-auto object-contain fawri-logo drop-shadow-lg group-hover:drop-shadow-2xl transition-all duration-300`}
          loading="eager"
        />
      </div>
    );
  }

  return (
    <div className={`${className} fawri-logo-glow flex items-center justify-center relative group transition-all duration-300 hover:scale-105`}>
      <img
        src={logoImage}
        alt="فوري FAWRI - منصة النقل الذكي المتطورة"
        className={`${imgSizeClasses[size]} w-auto object-contain fawri-logo drop-shadow-lg group-hover:drop-shadow-2xl transition-all duration-300`}
        loading="eager"
      />
      
      {/* Enhanced glow effect for new FAWRI logo */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/15 via-red-500/10 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg blur-xl"></div>
    </div>
  );
}