import React from 'react';
import { cn } from '../../lib/utils';
import { User } from 'lucide-react';

interface MemberAvatarProps {
  name: string;
  photo?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  name,
  photo,
  size = 'md',
  className,
}) => {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-base font-bold',
    xl: 'h-20 w-20 text-xl font-bold',
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return 'M';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className={cn(
          'rounded-full object-cover border border-slate-200/80 shadow-xs',
          sizeClasses[size],
          className
        )}
      />
    );
  }

  // Consistent background colors based on name string
  const colors = [
    'bg-emerald-600 text-white',
    'bg-slate-800 text-white',
    'bg-teal-600 text-white',
    'bg-indigo-600 text-white',
    'bg-cyan-700 text-white',
    'bg-zinc-700 text-white',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colorClass = colors[Math.abs(hash) % colors.length];

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold uppercase tracking-wider select-none shrink-0 shadow-xs border border-white/20',
        colorClass,
        sizeClasses[size],
        className
      )}
    >
      {name ? getInitials(name) : <User className="w-4 h-4" />}
    </div>
  );
};
