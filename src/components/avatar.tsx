import { cn, initialsOf } from '@/lib/utils';

type Props = {
  name: string;
  color?: string | null;
  emoji?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
};

const SIZES = {
  xs: 'h-5 w-5 text-[10px]',
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function Avatar({ name, color, emoji, size = 'md', className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full text-white font-medium select-none ring-2 ring-white shadow-sm',
        SIZES[size],
        className
      )}
      style={{ backgroundColor: color || '#22c55e' }}
      title={name}
    >
      {emoji ? <span>{emoji}</span> : initialsOf(name)}
    </span>
  );
}

export function AvatarStack({ users, size = 'sm', max = 4 }: {
  users: { name: string; avatar_color: string; emoji?: string | null }[];
  size?: 'xs' | 'sm' | 'md' | 'lg';
  max?: number;
}) {
  const shown = users.slice(0, max);
  const rest = users.length - shown.length;
  return (
    <div className="flex -space-x-2">
      {shown.map((u, i) => (
        <Avatar key={i} name={u.name} color={u.avatar_color} emoji={u.emoji} size={size} />
      ))}
      {rest > 0 && (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-zinc-700 text-xs font-medium ring-2 ring-white">
          +{rest}
        </span>
      )}
    </div>
  );
}
