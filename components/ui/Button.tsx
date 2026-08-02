import type { ButtonHTMLAttributes } from "react";

type ButtonVariante = "primary" | "secondary" | "ghost" | "gefahr";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: ButtonVariante;
}

const VARIANTEN: Record<ButtonVariante, string> = {
  primary: "bg-amber text-petrol hover:bg-amber/90",
  secondary: "bg-transparent text-petrol border border-petrol/30 hover:bg-petrol/5",
  ghost: "bg-transparent text-slate hover:bg-offwhite hover:text-petrol",
  gefahr: "bg-rust text-white hover:bg-rust/90",
};

export function Button({ variante = "secondary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTEN[variante]} ${className}`}
      {...props}
    />
  );
}
