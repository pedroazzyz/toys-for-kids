import { C, thinLine, starPath } from "@/lib/palette";

type IconProps = { className?: string };
const svgProps = { viewBox: "0 0 64 64", "aria-hidden": true, focusable: false } as const;

export function TeddyFaceIcon({ className }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <circle cx={16} cy={17} r={9} fill={C.honey} {...thinLine} />
      <circle cx={48} cy={17} r={9} fill={C.honey} {...thinLine} />
      <circle cx={32} cy={36} r={22} fill={C.honey} {...thinLine} />
      <ellipse cx={32} cy={43} rx={10} ry={8} fill={C.cream} {...thinLine} strokeWidth={3} />
      <ellipse cx={32} cy={39.5} rx={3.5} ry={2.5} fill={C.ink} />
      <circle cx={24} cy={32} r={2.6} fill={C.ink} />
      <circle cx={40} cy={32} r={2.6} fill={C.ink} />
      <path d="M28 46 q4 3 8 0" fill="none" {...thinLine} strokeWidth={2.5} />
    </svg>
  );
}

export function BackpackIcon({ className }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M24 16 V11 a8 8 0 0 1 16 0 V16" fill="none" {...thinLine} />
      <rect x={12} y={16} width={40} height={42} rx={12} fill={C.yellow} {...thinLine} />
      <rect x={20} y={36} width={24} height={14} rx={5} fill={C.yellow} {...thinLine} />
      <path d="M20 26 H44" {...thinLine} />
    </svg>
  );
}

export function BookIcon({ className }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <rect x={14} y={8} width={38} height={48} rx={5} fill={C.green} {...thinLine} />
      <path d="M20 8 V56" {...thinLine} />
      <rect x={26} y={16} width={20} height={9} rx={2} fill={C.white} {...thinLine} strokeWidth={3} />
      <path d="M26 36 H46 M26 44 H40" {...thinLine} />
    </svg>
  );
}

export function GradCapIcon({ className }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M16 31 V44 C24 51 40 51 48 44 V31" fill={C.blue} {...thinLine} />
      <path d="M4 26 L32 14 L60 26 L32 38 Z" fill={C.blue} {...thinLine} />
      <path d="M54 29 V44" {...thinLine} />
      <circle cx={54} cy={47} r={3.5} fill={C.ink} />
    </svg>
  );
}

export function ButterflyIcon({ className }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <ellipse cx={19} cy={23} rx={14} ry={12} transform="rotate(-20 19 23)" fill={C.purple} {...thinLine} />
      <ellipse cx={45} cy={23} rx={14} ry={12} transform="rotate(20 45 23)" fill={C.purple} {...thinLine} />
      <ellipse cx={22} cy={44} rx={10} ry={9} fill={C.purple} {...thinLine} />
      <ellipse cx={42} cy={44} rx={10} ry={9} fill={C.purple} {...thinLine} />
      <rect x={29} y={16} width={6} height={38} rx={3} fill={C.ink} />
      <path d="M30 16 Q27 7 21 6 M34 16 Q37 7 43 6" fill="none" {...thinLine} strokeWidth={3} />
    </svg>
  );
}

export function StarIcon({ className }: IconProps) {
  return (
    <svg {...svgProps} className={className}>
      <path d={starPath(32, 33, 27, 12)} fill={C.yellow} {...thinLine} />
    </svg>
  );
}

export function SantaHatIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" focusable="false" className={className}>
      <path d="M8 34 C10 12 34 2 50 14 C56 19 59 27 58 34 L50 30 C42 26 22 26 8 34 Z" fill={C.red} {...thinLine} />
      <rect x={4} y={30} width={50} height={12} rx={6} fill={C.white} {...thinLine} />
      <circle cx={57} cy={35} r={6} fill={C.white} {...thinLine} />
    </svg>
  );
}

export function XLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  );
}
