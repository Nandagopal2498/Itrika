"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionProps {
  title: string;
  defaultOpen?: boolean;
  open?: boolean;
  onToggle?: () => void;
  children: React.ReactNode;
}

export function Accordion({
  title,
  defaultOpen = false,
  open: controlledOpen,
  onToggle,
  children,
}: AccordionProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = typeof controlledOpen === "boolean";
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const handleClick = () => {
    if (onToggle) {
      onToggle();
    } else {
      setUncontrolledOpen((prev) => !prev);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={handleClick}
        className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-ink"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border px-4 py-3.5 text-xs leading-relaxed text-muted sm:text-sm">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
