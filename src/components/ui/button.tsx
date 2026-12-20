import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cta-button bg-brand-gold text-[#17105F] shadow-md shadow-[#17105F]/10 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#17105F]/20 active:translate-y-0",
        hero: "cta-button bg-brand-gold text-[#17105F] shadow-md shadow-[#17105F]/10 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#17105F]/20 active:translate-y-0",
        heroOutline: "border border-[#17105F] bg-[#17105F] text-white hover:-translate-y-0.5 hover:border-[#29264A] hover:bg-[#29264A]",
        heroGlass: "border border-white/80 bg-transparent text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/10",
        premium: "cta-button bg-brand-gold text-[#17105F] shadow-md shadow-[#17105F]/10 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#17105F]/20 active:translate-y-0",
        premiumOutline: "cta-button border border-brand-gold/75 bg-white/80 text-[#17105F] shadow-sm hover:-translate-y-0.5 hover:border-brand-gold hover:bg-[#FFF4D6] hover:text-[#17105F]",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-[#17105F] text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#29264A]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
        xl: "h-14 rounded-xl px-7 text-xs font-bold uppercase tracking-wider",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
