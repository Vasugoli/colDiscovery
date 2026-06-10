"use client";

import React, { useState, useTransition, Suspense, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useCompareStore } from "@/store/compareStore";
import { College, CollegeType } from "@/types";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CollegeSearch from "@/components/college/CollegeSearch";
import CollegeFilters from "@/components/college/CollegeFilters";
import CollegeGrid from "@/components/college/CollegeGrid";
import CompareBar from "@/components/college/CompareBar";
import { SlidersHorizontal, RotateCcw, X } from "lucide-react";

interface FilterState {
  state?: string;
  type?: CollegeType;
  minRating?: number;
  maxFees?: number;
}

function CollegesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [isPending, startTransition] = useTransition();

  const { colleges: compareColleges, addCollege, removeCollege } = useCompareStore();

  // Read initial states from URL
  const search = searchParams.get("search") || "";
  const state = searchParams.get("state") || undefined;
  const type = (searchParams.get("type") as CollegeType) || undefined;
  const minRating = searchParams.get("minRating") ? parseFloat(searchParams.get("minRating")!) : undefined;
  const maxFees = searchParams.get("maxFees") ? parseInt(searchParams.get("maxFees")!) : undefined;
  const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
  const sort = searchParams.get("sort") || "rating";

  const filters = useMemo((): FilterState => ({ state, type, minRating, maxFees }), [
    state,
    type,
    minRating,
    maxFees,
  ]);

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Sync state to URL helper
  const updateUrl = useCallback((newSearch: string, newFilters: FilterState, newSort: string, newPage: number) => {
    const params = new URLSearchParams();
    if (newSearch) params.set("search", newSearch);
    if (newFilters.state) params.set("state", newFilters.state);
    if (newFilters.type) params.set("type", newFilters.type);
    if (newFilters.minRating !== undefined) params.set("minRating", newFilters.minRating.toString());
    if (newFilters.maxFees !== undefined) params.set("maxFees", newFilters.maxFees.toString());
    if (newSort && newSort !== "rating") params.set("sort", newSort);
    if (newPage > 1) params.set("page", newPage.toString());

    startTransition(() => {
      router.push(`/colleges?${params.toString()}`);
    });
  }, [router]);

  // TanStack Query: fetch colleges matching the query parameters
  const { data: collegesData, isLoading } = useQuery<{
    colleges: College[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>({
    queryKey: ["colleges", search, state, type, minRating, maxFees, page, sort],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (state) params.set("state", state);
      if (type) params.set("type", type);
      if (minRating !== undefined) params.set("minRating", minRating.toString());
      if (maxFees !== undefined) params.set("maxFees", maxFees.toString());
      params.set("page", page.toString());
      params.set("limit", "9"); // 9 items per page
      params.set("sort", sort);

      const res = await fetch(`/api/colleges?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch colleges");
      return res.json();
    },
  });

  // Fetch saved colleges for bookmark state
  const { data: savedCollegesData } = useQuery<any[]>({
    queryKey: ["savedColleges"],
    queryFn: async () => {
      const res = await fetch("/api/saved");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!session,
  });

  const savedIds = savedCollegesData?.map((item) => item.collegeId) || [];

  // Toggle Save Mutation
  const toggleSaveMutation = useMutation({
    mutationFn: async (collegeId: string) => {
      const isSaved = savedIds.includes(collegeId);
      if (isSaved) {
        const res = await fetch(`/api/saved/${collegeId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to unsave");
        return { collegeId, action: "removed" };
      } else {
        const res = await fetch("/api/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ collegeId }),
        });
        if (!res.ok) throw new Error("Failed to save");
        return { collegeId, action: "added" };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedColleges"] });
    },
  });

  const handleToggleSave = useCallback((collegeId: string) => {
    if (!session) {
      router.push(`/login?callbackUrl=/colleges`);
      return;
    }
    toggleSaveMutation.mutate(collegeId);
  }, [session, router, toggleSaveMutation]);

  const handleToggleCompare = useCallback((college: College) => {
    const isComparing = compareColleges.some((c) => c.id === college.id);
    if (isComparing) {
      removeCollege(college.id);
    } else {
      addCollege(college);
    }
  }, [compareColleges, addCollege, removeCollege]);

  const handleSearch = useCallback((val: string) => {
    updateUrl(val, filters, sort, 1); // Reset page on search
  }, [updateUrl, filters, sort]);

  const handleFilters = useCallback((newFilters: FilterState) => {
    updateUrl(search, newFilters, sort, 1); // Reset page on filters
  }, [updateUrl, search, sort]);

  const handleSort = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    updateUrl(search, filters, e.target.value, 1);
  }, [updateUrl, search, filters]);

  const handlePageChange = useCallback((newPage: number) => {
    updateUrl(search, filters, sort, newPage);
  }, [updateUrl, search, filters, sort]);

  const handleClearFilters = useCallback(() => {
    updateUrl("", {}, "rating", 1);
    setIsMobileFiltersOpen(false);
  }, [updateUrl]);

  const removeFilterItem = useCallback((key: keyof FilterState) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    updateUrl(search, newFilters, sort, 1);
  }, [updateUrl, search, filters, sort]);

  // Check if there are active filters (excluding search & sort)
  const hasActiveFilters = !!(state || type || minRating !== undefined || maxFees !== undefined);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1 flex flex-col">
      <div className="flex flex-col gap-6">
        
        {/* Title & Metadata */}
        <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">Discover Colleges</h1>
            <p className="text-xs text-text-secondary mt-0.5 font-mono">
              Found {collegesData?.pagination?.total || 0} colleges in total
            </p>
          </div>

          {/* Sort & Mobile filter trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-border-custom bg-white px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-surface md:hidden cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-dropdown" className="text-xs font-medium text-text-secondary whitespace-nowrap">
                Sort by:
              </label>
              <select
                id="sort-dropdown"
                value={sort}
                onChange={handleSort}
                className="block rounded-lg border border-border-custom bg-white px-3 py-1.5 text-xs font-medium text-text-primary focus:border-accent focus:outline-none"
              >
                <option value="rating">Highest Rating</option>
                <option value="fees">Fees (Low to High)</option>
                <option value="name">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="w-full">
          <CollegeSearch value={search} onChange={handleSearch} />
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 bg-surface/50 border border-border-custom rounded-lg p-2.5">
            <span className="text-xs font-semibold text-text-secondary mr-1">Active:</span>
            
            {state && (
              <span className="inline-flex items-center gap-1 rounded bg-white border border-border-custom px-2 py-0.5 text-xs text-text-secondary font-medium">
                State: {state}
                <button onClick={() => removeFilterItem("state")} className="text-text-muted hover:text-destructive-custom">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {type && (
              <span className="inline-flex items-center gap-1 rounded bg-white border border-border-custom px-2 py-0.5 text-xs text-text-secondary font-medium">
                Type: {type.toLowerCase()}
                <button onClick={() => removeFilterItem("type")} className="text-text-muted hover:text-destructive-custom">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {minRating !== undefined && (
              <span className="inline-flex items-center gap-1 rounded bg-white border border-border-custom px-2 py-0.5 text-xs text-text-secondary font-medium font-mono">
                {minRating.toFixed(1)}★+
                <button onClick={() => removeFilterItem("minRating")} className="text-text-muted hover:text-destructive-custom font-sans">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {maxFees !== undefined && (
              <span className="inline-flex items-center gap-1 rounded bg-white border border-border-custom px-2 py-0.5 text-xs text-text-secondary font-medium font-mono">
                Under ₹{(maxFees / 100000).toFixed(1)}L
                <button onClick={() => removeFilterItem("maxFees")} className="text-text-muted hover:text-destructive-custom font-sans">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            <button
              onClick={handleClearFilters}
              className="text-xs font-bold text-accent hover:underline ml-auto"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Layout Content */}
        <div className="flex gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden md:block w-60 shrink-0 sticky top-24">
            <CollegeFilters
              filters={filters}
              onChange={handleFilters}
              onClear={handleClearFilters}
            />
          </aside>

          {/* Grid results */}
          <div className="flex-1">
            <CollegeGrid
              colleges={collegesData?.colleges || []}
              isLoading={isLoading || isPending}
              savedCollegeIds={savedIds}
              onToggleSave={handleToggleSave}
              compareColleges={compareColleges}
              onToggleCompare={handleToggleCompare}
              isLoadingSaveId={toggleSaveMutation.isPending ? toggleSaveMutation.variables : null}
              pagination={
                collegesData?.pagination
                  ? {
                      page: collegesData.pagination.page,
                      totalPages: collegesData.pagination.totalPages,
                      onPageChange: handlePageChange,
                    }
                  : undefined
              }
            />
          </div>
        </div>

      </div>

      {/* Mobile Drawer Slide-in Filters Overlay */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileFiltersOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
          />
          {/* Drawer container */}
          <div className="relative ml-0 flex h-full w-full max-w-xs flex-col bg-white py-4 shadow-xl overflow-y-auto">
            <div className="px-4 flex items-center justify-between pb-4 border-b border-border-custom">
              <h2 className="text-lg font-semibold text-text-primary">Filters</h2>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="rounded-md p-1.5 text-text-secondary hover:bg-surface focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4">
              <CollegeFilters
                filters={filters}
                onChange={(f) => {
                  handleFilters(f);
                }}
                onClear={handleClearFilters}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CollegesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />
      <Suspense fallback={
        <div className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        </div>
      }>
        <CollegesContent />
      </Suspense>
      <Footer />
      <CompareBar />
    </div>
  );
}
