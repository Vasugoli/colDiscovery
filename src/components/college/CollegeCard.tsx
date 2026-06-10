"use client";

import React from "react";
import Link from "next/link";
import { College } from "@/types";
import { Star, Heart, Check, Plus, Landmark } from "lucide-react";

interface CollegeCardProps {
  college: College;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  isComparing?: boolean;
  onToggleCompare?: (college: College) => void;
  isLoadingSave?: boolean;
}

export default function CollegeCard({
  college,
  isSaved = false,
  onToggleSave,
  isComparing = false,
  onToggleCompare,
  isLoadingSave = false,
}: CollegeCardProps) {
  const [imgError, setImgError] = React.useState(false);

  // Format fees to Lakhs (L) for Indian context e.g. 150000 -> 1.5L
  const formatFees = (fees: number) => {
    if (fees >= 100000) {
      return `\u20B9${(fees / 100000).toFixed(1)}L/yr`;
    }
    return `\u20B9${(fees / 1000).toFixed(0)}K/yr`;
  };

  // Format packages to LPA (Lakhs Per Annum) e.g. 800000 -> 8 LPA
  const formatPackage = (pkg: number) => {
    return `\u20B9${(pkg / 100000).toFixed(1)} LPA`;
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleSave) onToggleSave(college.id);
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleCompare) onToggleCompare(college);
  };

  return (
    <div className="college-card group relative flex flex-col">
      {/* College Image / Placeholder */}
      <div className="card-image-wrap bg-surface">
        {college.imageUrl && !imgError ? (
          <img
            src={college.imageUrl}
            alt={college.name}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 text-accent">
            <Landmark className="h-10 w-10 opacity-45 animate-pulse-slow" />
          </div>
        )}
        
        {/* Save/Bookmark Button */}
        <button
          onClick={handleSaveClick}
          disabled={isLoadingSave}
          className={`save-btn focus-ring ${isSaved ? "save-btn-active" : ""}`}
          aria-label={isSaved ? "Unsave college" : "Save college"}
        >
          <Heart className="h-4.5 w-4.5" />
        </button>

        {/* Floating Badges */}
        <div className="absolute bottom-3 left-3 flex gap-1.5 z-10">
          <span className="badge-type uppercase">
            {college.type.toLowerCase()}
          </span>
          <span className="badge-state">
            {college.state}
          </span>
        </div>
      </div>

      {/* College Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Name */}
        <h3 className="text-base font-semibold leading-tight text-text-primary group-hover:text-accent line-clamp-1">
          <Link href={`/colleges/${college.slug}`}>
            {college.name}
          </Link>
        </h3>
        
        {/* Location & Established */}
        <p className="mt-1 text-xs text-text-muted">
          {college.location} &middot; Est. {college.established}
        </p>

        {/* Stats Row */}
        <div className="card-stats-row">
          {/* Rating */}
          <div className="card-stat">
            <div className="flex items-center justify-center gap-1 font-semibold text-text-primary">
              <Star className="h-3.5 w-3.5 fill-[#F79009] text-[#F79009]" />
              <span className="card-stat-value">{college.rating.toFixed(1)}</span>
            </div>
            <div className="card-stat-label">Rating</div>
          </div>

          {/* Fees */}
          <div className="card-stat">
            <div className="card-stat-value">
              {formatFees(college.fees.undergraduate)}
            </div>
            <div className="card-stat-label">UG Fees</div>
          </div>

          {/* Placements */}
          <div className="card-stat">
            <div className="card-stat-value">
              {formatPackage(college.placements.averagePackage).replace("\u20B9", "").replace(" LPA", "L")}
            </div>
            <div className="card-stat-label">Avg Pkg</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <Link
            href={`/colleges/${college.slug}`}
            className="btn-view-details text-center"
          >
            View Details
          </Link>
          <button
            onClick={handleCompareClick}
            className={`btn-compare flex items-center justify-center gap-1 cursor-pointer ${
              isComparing
                ? "bg-accent! text-white! border-accent!"
                : ""
            }`}
          >
            {isComparing ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Comparing
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Compare
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
