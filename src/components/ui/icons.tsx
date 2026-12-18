type P = { size?: number; className?: string };
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const ChevronLeft = ({ size = 20, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}><path d="m15 18-6-6 6-6" /></svg>
);
export const ListIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
);
export const PlusIcon = ({ size = 26, className }: P) => (
  <svg {...base(size)} strokeWidth={2.4} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const CheckSquare = ({ size = 22, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);
export const ImageIcon = ({ size = 32, className }: P) => (
  <svg {...base(size)} strokeWidth={1.8} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);
export const ExternalIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const UserIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);
export const ChevronRight = ({ size = 20, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}><path d="m9 18 6-6-6-6" /></svg>
);
export const CalendarIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);
export const BellIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);
