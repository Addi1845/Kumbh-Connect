import { cn } from "@/lib/utils";

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  style?: React.CSSProperties;
}

export function Icon({ name, className, filled, style }: IconProps) {
  return (
    <span
      className={cn("material-symbols-outlined select-none", filled && "filled", className)}
      style={style}
    >
      {name}
    </span>
  );
}
