'use client';

import React from 'react';
import { cn } from './Button';

// ─── Avatar ──────────────────────────────────────────────────

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  className?: string;
  online?: boolean;
}

const avatarSizes: Record<AvatarSize, string> = {
  xs: 'w-6 h-6 text-2xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const indicatorSizes: Record<AvatarSize, string> = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-3.5 h-3.5',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function getColorFromName(name: string): string {
  const colors = [
    'from-brand-primary to-brand-secondary',
    'from-status-success to-brand-secondary',
    'from-status-warning to-status-danger',
    'from-brand-secondary to-status-success',
    'from-status-danger to-brand-primary',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index] ?? colors[0]!;
}

export function Avatar({ src, alt, name, size = 'md', className, online }: AvatarProps) {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className={cn('relative inline-flex flex-shrink-0', className)}>
      <div
        className={cn(
          'rounded-full overflow-hidden flex items-center justify-center font-semibold text-white',
          avatarSizes[size],
          !src || imgError
            ? `bg-gradient-to-br ${name ? getColorFromName(name) : 'from-brand-primary to-brand-secondary'}`
            : 'bg-background-elevated'
        )}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={alt ?? name ?? 'Avatar'}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : name ? (
          <span>{getInitials(name)}</span>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-3/5 h-3/5 text-white/80">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        )}
      </div>
      {online !== undefined && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-2 border-background',
            indicatorSizes[size],
            online ? 'bg-status-success' : 'bg-text-tertiary'
          )}
          aria-label={online ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
}

// ─── Avatar Group ─────────────────────────────────────────────

export interface AvatarGroupProps {
  users: Array<{ src?: string; name?: string; alt?: string }>;
  max?: number;
  size?: AvatarSize;
  className?: string;
}

export function AvatarGroup({ users, max = 4, size = 'sm', className }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const overflow = users.length - max;

  return (
    <div className={cn('flex -space-x-2', className)}>
      {visible.map((user, i) => (
        <Avatar
          key={i}
          src={user.src}
          name={user.name}
          alt={user.alt}
          size={size}
          className="ring-2 ring-background"
        />
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            'rounded-full bg-background-elevated ring-2 ring-background',
            'flex items-center justify-center text-text-secondary font-medium',
            avatarSizes[size]
          )}
        >
          <span className={size === 'xs' ? 'text-2xs' : 'text-xs'}>+{overflow}</span>
        </div>
      )}
    </div>
  );
}
