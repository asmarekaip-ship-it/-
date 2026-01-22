
import React from 'react';

interface CardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  children?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, value, icon, color, children }) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
          {icon}
        </div>
      </div>
      {children && <div className="mt-2 pt-4 border-t border-stone-100">{children}</div>}
    </div>
  );
};

export default Card;
