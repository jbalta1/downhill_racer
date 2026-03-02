import React from "react";
import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";

interface NeonButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "accent";
}

export function NeonButton({ children, className, variant = "primary", ...props }: NeonButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "px-6 py-3 font-display text-sm tracking-widest uppercase transition-all duration-300",
        "bg-background/80 backdrop-blur-sm",
        variant === "primary" ? "neon-box-primary text-primary hover:bg-primary/10" : "",
        variant === "accent" ? "neon-box-accent text-accent hover:bg-accent/10" : "",
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}
