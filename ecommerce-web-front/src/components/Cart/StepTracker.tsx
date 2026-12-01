"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface StepTrackerProps {
  currentStep: number;
}

export default function StepTracker({ currentStep }: StepTrackerProps) {
  const steps = [
    { number: 1, label: "Cart" },
    { number: 2, label: "Details" },
    { number: 3, label: "Payment" },
  ];

  // Calculate progress bar width percentage
  // Step 1 = 0%, Step 2 = 50%, Step 3 = 100%
  const progressWidth = `${((currentStep - 1) / (steps.length - 1)) * 100}%`;

  return (
    <div className="w-full max-w-md mx-auto my-6 md:my-10 px-6 isolation-auto">
      <div className="relative flex items-center justify-between z-0">
        {/* Background Track Line (Incomplete) */}
        <div className="absolute left-2 right-0 top-4 md:top-5 h-px bg-stone-200 -z-10" />

        {/* Dynamic Progress Fill Line (Maroon) */}
        <div
          className="absolute  left-2 top-4 md:top-5 h-2 bg-[#801818] transition-all duration-500 ease-in-out -z-10"
          style={{ width: progressWidth }}
        />

        {steps.map((step) => {
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;

          return (
            <div
              key={step.number}
              className="flex flex-col items-center select-none"
            >
              {/* Step Circle */}
              <div
                className={cn(
                  "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold font-manrope text-sm md:text-base border transition-all duration-300 bg-white",
                  isActive &&
                    "bg-[#801818] border-[#801818] text-white shadow-sm ring-4 ring-[#fff0ee]",
                  isCompleted && "bg-[#801818] border-[#801818] text-white",
                  !isActive &&
                    !isCompleted &&
                    "border-stone-200 text-stone-400",
                )}
              >
                {step.number}
              </div>

              {/* Step Label */}
              <span
                className={cn(
                  "mt-2 text-[11px] md:text-xs font-bold tracking-wide font-manrope uppercase transition-all duration-300 text-center",
                  isActive ? "text-[#801818]" : "text-stone-400",
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
