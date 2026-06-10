"use client";

import React from "react";
import Link from "next/link";
import { College } from "@/types";
import { Star, X, Trash2, Trophy, Landmark } from "lucide-react";

interface CompareTableProps {
  colleges: College[];
  onRemove: (id: string) => void;
}

export default function CompareTable({ colleges, onRemove }: CompareTableProps) {
  if (colleges.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center border border-dashed border-border-custom rounded-xl p-12 text-center bg-surface">
        <Landmark className="h-12 w-12 text-text-muted mb-4" />
        <h3 className="text-lg font-semibold text-text-primary">No colleges to compare</h3>
        <p className="text-sm text-text-secondary mt-1">
          Select colleges from the search page to see them compared here.
        </p>
        <Link
          href="/colleges"
          className="mt-4 inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
        >
          Browse Colleges
        </Link>
      </div>
    );
  }

  // Format currency helpers
  const formatFees = (val: number) => {
    return `\u20B9${(val / 100000).toFixed(2)}L/yr`;
  };

  const formatPackage = (val: number) => {
    return `\u20B9${(val / 100000).toFixed(2)} LPA`;
  };

  // Find best values for highlights
  const getLowestFees = () => {
    if (colleges.length < 2) return null;
    const feesList = colleges.map((c) => c.fees.undergraduate);
    const minFee = Math.min(...feesList);
    return minFee;
  };

  const getHighestPackage = () => {
    if (colleges.length < 2) return null;
    const pkgList = colleges.map((c) => c.placements.averagePackage);
    const maxPkg = Math.max(...pkgList);
    return maxPkg;
  };

  const minFee = getLowestFees();
  const maxPkg = getHighestPackage();

  return (
    <div className="w-full overflow-x-auto border border-border-custom rounded-xl bg-white shadow-sm">
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        
        {/* Table Header: Names and Photos */}
        <thead>
          <tr className="border-b border-border-custom bg-surface/50">
            <th className="w-1/4 p-4 font-semibold text-text-secondary">Metric</th>
            {colleges.map((college) => (
              <th key={college.id} className="p-4 border-l border-border-custom w-1/4 relative group">
                <div className="flex flex-col gap-2">
                  <div className="relative h-28 w-full rounded-lg overflow-hidden bg-surface">
                    {college.imageUrl ? (
                      <img
                        src={college.imageUrl}
                        alt={college.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-accent-light text-accent">
                        <Landmark className="h-8 w-8" />
                      </div>
                    )}
                    
                    <button
                      onClick={() => onRemove(college.id)}
                      className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-text-secondary hover:bg-destructive hover:text-white shadow transition-all duration-150 cursor-pointer"
                      aria-label="Remove from comparison"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <h4 className="font-semibold text-text-primary leading-tight text-sm line-clamp-2">
                      <Link href={`/colleges/${college.slug}`} className="hover:text-accent">
                        {college.name}
                      </Link>
                    </h4>
                    <span className="text-[10px] uppercase font-bold text-text-muted mt-1 inline-block bg-surface px-1.5 py-0.5 rounded border border-border-custom">
                      {college.type.toLowerCase()}
                    </span>
                  </div>
                </div>
              </th>
            ))}
            
            {/* Fill empty comparison slots if < 3 */}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <th key={`empty-${idx}`} className="p-4 border-l border-border-custom w-1/4 text-center align-middle bg-surface/20 text-text-muted">
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-border-custom bg-white text-text-muted mb-2">
                    +
                  </div>
                  <Link href="/colleges" className="text-xs text-accent hover:underline">
                    Add college
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {/* Rating */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Rating</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom">
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-[#F79009] text-[#F79009]" />
                  <span className="font-semibold font-mono text-text-primary">
                    {college.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-text-muted font-mono">
                    ({college.totalRating} reviews)
                  </span>
                </div>
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-rating-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* Location */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Location</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom text-text-primary">
                {college.location}
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-location-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* Established */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Established</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom font-mono text-text-primary">
                {college.established}
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-est-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* UG Fees (Highlight Minimum) */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">UG Fees</td>
            {colleges.map((college) => {
              const isBest = minFee !== null && college.fees.undergraduate === minFee;
              return (
                <td
                  key={college.id}
                  className={`p-4 border-l border-border-custom font-mono font-semibold transition-colors ${
                    isBest ? "bg-[#EFF6FF] text-[#2563EB]" : "text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {isBest && (
                      <span className="inline-flex rounded-full bg-[#12B76A]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#12B76A] uppercase font-sans tracking-wide">
                        Best Value
                      </span>
                    )}
                    {formatFees(college.fees.undergraduate)}
                  </div>
                </td>
              );
            })}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-ugfees-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* PG Fees */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">PG Fees</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom font-mono text-text-primary">
                {formatFees(college.fees.postgraduate)}
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-pgfees-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* Average Package (Highlight Maximum) */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Avg Placement</td>
            {colleges.map((college) => {
              const isBest = maxPkg !== null && college.placements.averagePackage === maxPkg;
              return (
                <td
                  key={college.id}
                  className={`p-4 border-l border-border-custom font-mono font-semibold transition-colors ${
                    isBest ? "bg-[#EFF6FF] text-[#2563EB]" : "text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {isBest && (
                      <span className="inline-flex rounded-full bg-[#12B76A]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#12B76A] uppercase font-sans tracking-wide">
                        Top Package
                      </span>
                    )}
                    {formatPackage(college.placements.averagePackage)}
                  </div>
                </td>
              );
            })}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-avgpkg-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* Highest Package */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Highest Package</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom font-mono text-text-primary">
                {formatPackage(college.placements.highestPackage)}
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-maxpkg-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* Top Recruiters */}
          <tr className="border-b border-border-custom hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Top Recruiters</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom">
                <div className="flex flex-wrap gap-1.5">
                  {college.placements.topRecruiters.map((recru, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-md bg-surface px-2 py-1 text-xs font-medium text-text-secondary border border-border-custom"
                    >
                      {recru}
                    </span>
                  ))}
                </div>
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-recru-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

          {/* Courses Offered */}
          <tr className="hover:bg-surface/30">
            <td className="p-4 font-medium text-text-secondary">Courses</td>
            {colleges.map((college) => (
              <td key={college.id} className="p-4 border-l border-border-custom vertical-top">
                <ul className="list-disc pl-4 space-y-1 text-xs text-text-secondary">
                  {college.courses.map((course, idx) => (
                    <li key={idx}>{course}</li>
                  ))}
                </ul>
              </td>
            ))}
            {Array.from({ length: 3 - colleges.length }).map((_, idx) => (
              <td key={`empty-courses-${idx}`} className="p-4 border-l border-border-custom bg-surface/10" />
            ))}
          </tr>

        </tbody>
      </table>
    </div>
  );
}
