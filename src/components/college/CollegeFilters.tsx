"use client";

import React from "react";
import { CollegeType } from "@/types";
import { Filter, RotateCcw, Star, Wallet, MapPin } from "lucide-react";

interface FilterState {
  state?: string;
  type?: CollegeType;
  minRating?: number;
  maxFees?: number;
}

interface CollegeFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onClear: () => void;
}

const INDIAN_STATES = [
  "Maharashtra",
  "Karnataka",
  "Tamil Nadu",
  "Delhi",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Kerala"
];

export default function CollegeFilters({
  filters,
  onChange,
  onClear,
}: CollegeFiltersProps) {
  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...filters, state: e.target.value || undefined });
  };

  const handleTypeSelect = (type: CollegeType | undefined) => {
    onChange({ ...filters, type });
  };

  const handleRatingSelect = (minRating: number | undefined) => {
    onChange({ ...filters, minRating });
  };

  const handleFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    onChange({ ...filters, maxFees: value === 500000 ? undefined : value });
  };

  const formatFeeValue = (val: number | undefined) => {
    if (val === undefined || val >= 500000) return "Any Fees";
    return `Under \u20B9${(val / 100000).toFixed(1)}L/yr`;
  };

  const minFeesValue = 30000;
  const maxFeesValue = 500000;
  const currentFeesValue = filters.maxFees || 500000;
  const progressPercent = ((currentFeesValue - minFeesValue) / (maxFeesValue - minFeesValue)) * 100;

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-border-custom bg-white p-5 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-custom pb-4">
        <div className="flex items-center gap-2 font-semibold text-text-primary">
          <Filter className="h-4.5 w-4.5 text-accent" />
          <span>Filters</span>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-accent transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* State Filter */}
      <div className="flex flex-col gap-2">
        <label htmlFor="state-filter" className="filter-section-header">
          <MapPin className="h-3.5 w-3.5 text-text-muted" />
          State / Location
        </label>
        <select
          id="state-filter"
          value={filters.state || ""}
          onChange={handleStateChange}
          className="block w-full rounded-lg border border-border-custom bg-white px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="">All States</option>
          {INDIAN_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* College Type Filter */}
      <div className="flex flex-col gap-2">
        <label className="filter-section-header">
          College Type
        </label>
        <div className="flex flex-wrap gap-1.5">
          {(["GOVERNMENT", "PRIVATE", "DEEMED"] as CollegeType[]).map((t) => {
            const isSelected = filters.type === t;
            return (
              <button
                key={t}
                onClick={() => handleTypeSelect(isSelected ? undefined : t)}
                className={`type-toggle cursor-pointer ${
                  isSelected ? "type-toggle-active" : ""
                }`}
              >
                {t.toLowerCase()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Min Rating Filter */}
      <div className="flex flex-col gap-2">
        <label className="filter-section-header">
          <Star className="h-3.5 w-3.5 text-text-muted" />
          Minimum Rating
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {([undefined, 3.5, 4.0, 4.5] as (number | undefined)[]).map((r) => {
            const isSelected = filters.minRating === r;
            return (
              <button
                key={r === undefined ? "all" : r}
                onClick={() => handleRatingSelect(r)}
                className={`type-toggle cursor-pointer font-mono ${
                  isSelected ? "type-toggle-active font-sans" : ""
                }`}
              >
                {r === undefined ? "All" : `${r}\u2605`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Max Fees Filter */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-text-secondary">
          <label htmlFor="fees-range" className="filter-section-header mb-0">
            <Wallet className="h-3.5 w-3.5 text-text-muted" />
            Max Fees (UG)
          </label>
          <span className="font-mono text-accent normal-case font-bold">
            {formatFeeValue(filters.maxFees)}
          </span>
        </div>
        <input
          id="fees-range"
          type="range"
          min="30000"
          max="500000"
          step="10000"
          value={filters.maxFees || 500000}
          onChange={handleFeeChange}
          style={{ "--progress": `${progressPercent}%` } as React.CSSProperties}
          className="h-1.5 w-full cursor-pointer rounded-lg bg-border-custom accent-accent"
        />
        <div className="flex justify-between text-[10px] font-mono text-text-muted">
          <span>₹30K</span>
          <span>₹2.5L</span>
          <span>Any</span>
        </div>
      </div>

    </div>
  );
}
