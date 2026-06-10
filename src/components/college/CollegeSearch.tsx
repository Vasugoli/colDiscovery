"use client";

import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";

interface CollegeSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function CollegeSearch({
  value,
  onChange,
  placeholder = "Search colleges by name or location...",
}: CollegeSearchProps) {
  const [localValue, setLocalValue] = useState(value);

  // Sync state if parent value changes (e.g. from Clear All)
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounce effect
  useEffect(() => {
    if (localValue === value) return;

    const handler = setTimeout(() => {
      onChange(localValue);
    }, 300); // 300ms debounce

    return () => {
      clearTimeout(handler);
    };
  }, [localValue, onChange, value]);

  return (
    <div className="relative w-full rounded-lg shadow-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <Search className="h-5 w-5 text-text-muted" aria-hidden="true" />
      </div>
      <input
        type="text"
        name="search"
        id="search"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className="block w-full rounded-lg border border-border-custom bg-white py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder-text-muted transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        placeholder={placeholder}
      />
    </div>
  );
}
