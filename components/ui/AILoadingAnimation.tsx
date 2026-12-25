// components/ui/AILoadingAnimation.tsx
"use client";

import { Icons } from "@/components/ui/icons";

interface AILoadingAnimationProps {
  message?: string;
}

export function AILoadingAnimation({
  message = "AI is working its magic...",
}: AILoadingAnimationProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="relative">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping" />

        {/* Middle ring */}
        <div className="absolute inset-2 rounded-full border-4 border-primary/40 animate-pulse" />

        {/* Inner icon */}
        <div className="relative h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
          <Icons.sparkles className="h-10 w-10 text-primary animate-pulse" />
        </div>
      </div>

      <div className="mt-8 text-center space-y-2">
        <p className="font-medium">{message}</p>
        <div className="flex items-center justify-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
          <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
          <span className="h-2 w-2 rounded-full bg-primary animate-bounce" />
        </div>
      </div>
    </div>
  );
}
