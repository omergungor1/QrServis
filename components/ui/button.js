import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}) {
  const variants = {
    default: "bg-pill-active text-white hover:bg-foreground/90",
    secondary: "bg-header text-foreground hover:bg-header-dark",
    outline: "border border-border bg-surface hover:bg-background",
    ghost: "hover:bg-background",
    destructive: "bg-red-500 text-white hover:bg-red-600",
    link: "text-accent underline-offset-4 hover:underline",
    accent: "bg-accent text-white hover:bg-accent-dark",
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-8 rounded-full px-4 text-sm",
    lg: "h-12 rounded-full px-8 text-base",
    icon: "h-10 w-10",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
