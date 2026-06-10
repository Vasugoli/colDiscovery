"use client";

import React from "react";
import Link from "next/link";
import { useCompareStore } from "@/store/compareStore";
import { X, GitCompare } from "lucide-react";

export default function CompareBar() {
  const { colleges, removeCollege, clearAll } = useCompareStore();

  if (colleges.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-text-primary/20 bg-text-primary text-white shadow-lg transition-transform duration-250 ease-out animate-slide-up">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Status Label */}
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-accent-light" />
            <span className="text-sm font-medium">
              Comparing ({colleges.length}/3)
            </span>
          </div>

          {/* College Items */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {colleges.map((college) => (
              <div
                key={college.id}
                className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-sm"
              >
                <span className="max-w-[120px] truncate">{college.name}</span>
                <button
                  onClick={() => removeCollege(college.id)}
                  className="rounded-full p-0.5 hover:bg-white/20 transition-colors"
                  aria-label={`Remove ${college.name} from comparison`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            
            {colleges.length < 3 && (
              <div className="hidden md:block rounded-lg border border-dashed border-white/20 px-3 py-1.5 text-xs text-white/50">
                + Add up to {3 - colleges.length} more
              </div>
            )}
          </div>

          {/* Action Links */}
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={clearAll}
              className="text-xs text-white/70 hover:text-white underline transition-colors cursor-pointer"
            >
              Clear all
            </button>
            <Link
              href="/colleges/compare"
              className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent"
            >
              Compare Now
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
