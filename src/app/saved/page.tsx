"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useCompareStore } from "@/store/compareStore";
import { College, SavedCollege } from "@/types";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CollegeCard from "@/components/college/CollegeCard";
import CompareBar from "@/components/college/CompareBar";
import { Heart, Landmark, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SavedCollegesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();

  const { colleges: compareColleges, addCollege, removeCollege } = useCompareStore();

  // Fetch saved colleges list
  const { data: savedColleges, isLoading } = useQuery<SavedCollege[]>({
    queryKey: ["savedColleges"],
    queryFn: async () => {
      const res = await fetch("/api/saved");
      if (!res.ok) throw new Error("Failed to fetch saved colleges");
      return res.json();
    },
    enabled: status === "authenticated", // Only run if authenticated
  });

  // Toggle Save Mutation (specifically DELETE for this page)
  const unsaveMutation = useMutation({
    mutationFn: async (collegeId: string) => {
      const res = await fetch(`/api/saved/${collegeId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to unsave");
      return collegeId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedColleges"] });
    },
  });

  const handleToggleSave = (collegeId: string) => {
    unsaveMutation.mutate(collegeId);
  };

  const handleToggleCompare = (college: College) => {
    const isComparing = compareColleges.some((c) => c.id === college.id);
    if (isComparing) {
      removeCollege(college.id);
    } else {
      addCollege(college);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
          <p className="text-sm text-text-secondary mt-2">Loading saved colleges...</p>
        </div>
        <Footer />
      </div>
    );
  }

  // Double check auth protection
  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <Landmark className="h-12 w-12 text-text-muted mb-4" />
          <h1 className="text-xl font-bold text-text-primary">Please Sign In</h1>
          <p className="text-sm text-text-secondary mt-1 max-w-sm">
            You must be logged in to view your saved colleges list.
          </p>
          <Link
            href="/login?callbackUrl=/saved"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Sign In
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const collegesList = savedColleges?.map((sc) => sc.college).filter((c): c is College => !!c) || [];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex flex-col gap-6">
        
        {/* Header */}
        <div>
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-[#12B76A] fill-current" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">
              Saved Colleges
            </h1>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Your personal shortlist of bookmarked institutions.
          </p>
        </div>

        {/* List Grid / Empty state */}
        <div className="flex-1">
          {collegesList.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-dashed border-border-custom rounded-xl p-12 text-center bg-surface">
              <Heart className="h-12 w-12 text-text-muted mb-4" />
              <h3 className="text-lg font-semibold text-text-primary">Your list is empty</h3>
              <p className="text-sm text-text-secondary mt-1">
                You haven&apos;t bookmarked any colleges yet.
              </p>
              <Link
                href="/colleges"
                className="mt-4 inline-flex items-center gap-1 bg-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent-hover transition-colors"
              >
                Browse Colleges
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collegesList.map((college) => {
                const isComparing = compareColleges.some((c) => c.id === college.id);
                return (
                  <CollegeCard
                    key={college.id}
                    college={college}
                    isSaved={true}
                    onToggleSave={handleToggleSave}
                    isComparing={isComparing}
                    onToggleCompare={handleToggleCompare}
                    isLoadingSave={unsaveMutation.isPending && unsaveMutation.variables === college.id}
                  />
                );
              })}
            </div>
          )}
        </div>

      </main>

      <Footer />
      <CompareBar />
    </div>
  );
}
