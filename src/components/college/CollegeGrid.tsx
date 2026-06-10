"use client";

import React from "react";
import { College } from "@/types";
import CollegeCard from "./CollegeCard";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";

interface PaginationInfo {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

interface CollegeGridProps {
  colleges: College[];
  isLoading: boolean;
  savedCollegeIds?: string[];
  onToggleSave?: (id: string) => void;
  compareColleges?: College[];
  onToggleCompare?: (college: College) => void;
  pagination?: PaginationInfo;
  isLoadingSaveId?: string | null;
}

export default function CollegeGrid({
  colleges,
  isLoading,
  savedCollegeIds = [],
  onToggleSave,
  compareColleges = [],
  onToggleCompare,
  pagination,
  isLoadingSaveId = null,
}: CollegeGridProps) {
  // Skeleton count based on average page size
  const skeletonCount = 6;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col overflow-hidden rounded-xl border border-border-custom bg-white shadow-sm h-[380px]"
          >
            {/* Image Skeleton */}
            <div className="h-44 w-full bg-surface animate-pulse" />
            
            {/* Content Skeleton */}
            <div className="flex flex-1 flex-col p-4 space-y-3">
              <div className="h-4 w-3/4 rounded bg-surface animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-surface animate-pulse" />
              
              {/* Row Stats Skeleton */}
              <div className="grid grid-cols-3 gap-2 border-t border-b border-border-custom py-3 mt-4">
                <div className="h-5 bg-surface rounded animate-pulse" />
                <div className="h-5 bg-surface rounded animate-pulse" />
                <div className="h-5 bg-surface rounded animate-pulse" />
              </div>
              
              {/* Action Skeleton */}
              <div className="flex gap-2 pt-2">
                <div className="h-8 flex-1 bg-surface rounded-lg animate-pulse" />
                <div className="h-8 w-20 bg-surface rounded-lg animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (colleges.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border-custom bg-white py-16 px-4 text-center">
        <Inbox className="h-12 w-12 text-text-muted mb-3" />
        <h3 className="text-base font-semibold text-text-primary">No colleges found</h3>
        <p className="text-sm text-text-secondary mt-1 max-w-sm">
          No colleges match your filters. Try adjusting them or clear filters to see all colleges.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {colleges.map((college) => {
          const isSaved = savedCollegeIds.includes(college.id);
          const isComparing = compareColleges.some((c) => c.id === college.id);
          return (
            <CollegeCard
              key={college.id}
              college={college}
              isSaved={isSaved}
              onToggleSave={onToggleSave}
              isComparing={isComparing}
              onToggleCompare={onToggleCompare}
              isLoadingSave={isLoadingSaveId === college.id}
            />
          );
        })}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border-custom pt-6">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="relative inline-flex items-center rounded-md border border-border-custom bg-white px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="relative ml-3 inline-flex items-center rounded-md border border-border-custom bg-white px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface disabled:opacity-50"
            >
              Next
            </button>
          </div>
          
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-text-secondary font-mono">
                Showing Page <span className="font-semibold text-text-primary">{pagination.page}</span> of{" "}
                <span className="font-semibold text-text-primary">{pagination.totalPages}</span>
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-xs bg-white" aria-label="Pagination">
                <button
                  onClick={() => pagination.onPageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="relative inline-flex items-center rounded-l-md px-2 py-2 text-text-secondary border border-border-custom hover:bg-surface disabled:opacity-50 cursor-pointer"
                >
                  <span className="sr-only">Previous</span>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                
                {Array.from({ length: pagination.totalPages }).map((_, index) => {
                  const pageNumber = index + 1;
                  const isCurrent = pageNumber === pagination.page;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => pagination.onPageChange(pageNumber)}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`relative inline-flex items-center px-4 py-2 text-xs font-semibold font-mono border-t border-b border-r border-border-custom cursor-pointer transition-colors ${
                        isCurrent
                          ? "z-10 bg-accent text-white border-accent"
                          : "text-text-secondary hover:bg-surface bg-white"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  onClick={() => pagination.onPageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="relative inline-flex items-center rounded-r-md px-2 py-2 text-text-secondary border-t border-b border-r border-border-custom hover:bg-surface disabled:opacity-50 cursor-pointer"
                >
                  <span className="sr-only">Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
