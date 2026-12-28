import {
  Code2,
  GitPullRequest,
  Lock,
  Network,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { CategoryIconName } from '../content/types';

interface CategoryIconProps {
  name: CategoryIconName;
  className?: string;
}

export function CategoryIcon({ name, className = 'h-4 w-4' }: CategoryIconProps) {
  switch (name) {
    case 'shield-check':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'code-2':
      return <Code2 className={className} aria-hidden="true" />;
    case 'network':
      return <Network className={className} aria-hidden="true" />;
    case 'lock':
      return <Lock className={className} aria-hidden="true" />;
    case 'git-pull-request':
      return <GitPullRequest className={className} aria-hidden="true" />;
    case 'scale':
      return <Scale className={className} aria-hidden="true" />;
  }
}

export function MsiBrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill="#1D4ED8" />
      <path
        d="M8 22V10H11.2L16 17.2L20.8 10H24V22H21.2V14.5L16.9 20.8H15.1L10.8 14.5V22H8Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
