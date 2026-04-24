import { Category } from '@/types/expense';
import { CATEGORY_CONFIG } from '@/constants/categories';

interface BadgeProps {
  category: Category;
  showIcon?: boolean;
  size?: 'sm' | 'md';
}

export default function Badge({ category, showIcon = true, size = 'md' }: BadgeProps) {
  const cfg = CATEGORY_CONFIG[category];
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${cfg.bg} ${cfg.text} ${cfg.border} border ${sizeClass}`}
    >
      {showIcon && <span className="leading-none">{cfg.icon}</span>}
      {category}
    </span>
  );
}
