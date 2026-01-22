
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', icon, className, ...props }) => {
  const baseClasses = "px-4 py-2.5 rounded-lg font-medium text-sm flex items-center justify-center space-x-2 space-x-reverse transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-95";
  
  const variantClasses = {
    primary: 'bg-slate-800 text-white hover:bg-slate-900 focus:ring-slate-500 hover:shadow-md border border-transparent',
    secondary: 'bg-white text-slate-700 border border-stone-300 hover:bg-stone-50 hover:border-stone-400 focus:ring-stone-400',
    danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 focus:ring-red-500',
  };

  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${className || ''}`.trim();

  return (
    <button className={combinedClasses} {...props}>
      {icon && <span className="opacity-90">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};

export default Button;
