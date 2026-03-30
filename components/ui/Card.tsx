interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-[#2a2a2a] bg-[#141414] p-4 ${onClick ? 'cursor-pointer active:bg-[#1e1e1e]' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
