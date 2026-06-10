"use client";

import React from "react";
import { useCompareStore } from "@/store/compareStore";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CompareTable from "@/components/college/CompareTable";
import { GitCompare, Landmark } from "lucide-react";

export default function ComparePage() {
  const { colleges, removeCollege, clearAll } = useCompareStore();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <GitCompare className="h-6 w-6 text-accent" />
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                Compare Colleges
              </h1>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              Review side-by-side fee metrics, rating stats, and average placement packages.
            </p>
          </div>

          {colleges.length > 0 && (
            <button
              onClick={clearAll}
              className="inline-flex items-center justify-center rounded-lg border border-border-custom bg-white px-4 py-2 text-xs font-semibold text-text-secondary hover:bg-surface hover:text-text-primary transition-colors cursor-pointer"
            >
              Clear Comparison List
            </button>
          )}
        </div>

        {/* Comparison Table */}
        <div className="flex-1">
          <CompareTable colleges={colleges} onRemove={removeCollege} />
        </div>

      </main>

      <Footer />
    </div>
  );
}
