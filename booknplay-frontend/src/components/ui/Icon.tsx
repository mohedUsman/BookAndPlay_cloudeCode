import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const baseProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const Icon = {
  Logo: ({ size = 28, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3.5c2.5 2.5 4 5.5 4 8.5s-1.5 6-4 8.5M12 3.5C9.5 6 8 9 8 12s1.5 6 4 8.5" />
    </svg>
  ),
  Field: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 12h18M12 5v14" />
    </svg>
  ),
  Calendar: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  Pin: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  ),
  Clock: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  Coin: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 8h6M9 12h6M10 16h4" />
    </svg>
  ),
  Bell: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z" />
      <path d="M10 21a2 2 0 0 0 4 0" />
    </svg>
  ),
  Receipt: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M5 3h14v18l-3-2-3 2-2-2-3 2-3-2V3Z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  ),
  Plus: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Trash: ({ size = 16, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
    </svg>
  ),
  Edit: ({ size = 16, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  ),
  Check: ({ size = 16, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ),
  X: ({ size = 16, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  Search: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  ),
  User: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  ),
  Logout: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  ),
  Mail: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  Lock: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 1 1 8 0v4" />
    </svg>
  ),
  Phone: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M22 16.92V21a1 1 0 0 1-1.1 1A19 19 0 0 1 2 4.1 1 1 0 0 1 3 3h4.09a1 1 0 0 1 1 .75l1 4a1 1 0 0 1-.27 1L7 10.5a16 16 0 0 0 6.5 6.5l1.75-1.82a1 1 0 0 1 1-.27l4 1a1 1 0 0 1 .75 1Z" />
    </svg>
  ),
  Sun: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  ),
  Moon: ({ size = 18, ...rest }: IconProps) => (
    <svg {...baseProps(size)} {...rest}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  ),
};

export type IconName = keyof typeof Icon;
