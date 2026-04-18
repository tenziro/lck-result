interface HexLogoProps {
  size?: number;
  color?: string;
}

export function HexLogo({ size = 22, color = '#c8aa6e' }: HexLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 2L3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6l-9-4z"
        stroke={color}
        strokeWidth="1.2"
        fill="#091428"
      />
      <path
        d="M12 7l-4 2v3c0 2.5 1.8 4.5 4 5 2.2-.5 4-2.5 4-5V9l-4-2z"
        fill={color}
      />
    </svg>
  );
}

export function HexOrnament({ size = 240 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 200 230"
      width={size}
      height={size * 1.15}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon points="100,10 180,55 180,175 100,220 20,175 20,55" stroke="#c8aa6e" strokeWidth="1" fill="none" />
      <polygon points="100,30 162,65 162,165 100,200 38,165 38,65" stroke="#785a28" strokeWidth="0.5" fill="none" />
      <polygon points="100,60 140,83 140,147 100,170 60,147 60,83" fill="#091428" stroke="#c8aa6e" strokeWidth="0.5" />
      <circle cx="100" cy="115" r="22" stroke="#c8aa6e" strokeWidth="1" fill="none" />
      <circle cx="100" cy="115" r="5" fill="#c8aa6e" />
      <line x1="100" y1="10" x2="100" y2="30" stroke="#c8aa6e" strokeWidth="0.5" />
      <line x1="180" y1="55" x2="162" y2="65" stroke="#c8aa6e" strokeWidth="0.5" />
      <line x1="180" y1="175" x2="162" y2="165" stroke="#c8aa6e" strokeWidth="0.5" />
      <line x1="100" y1="220" x2="100" y2="200" stroke="#c8aa6e" strokeWidth="0.5" />
      <line x1="20" y1="175" x2="38" y2="165" stroke="#c8aa6e" strokeWidth="0.5" />
      <line x1="20" y1="55" x2="38" y2="65" stroke="#c8aa6e" strokeWidth="0.5" />
    </svg>
  );
}
