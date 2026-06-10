"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useCompareStore } from "@/store/compareStore";
import { College } from "@/types";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CollegeCard from "@/components/college/CollegeCard";
import CompareBar from "@/components/college/CompareBar";
import { Search, Compass, ShieldCheck, Heart, Sparkles, BookOpen, GraduationCap, MapPin } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState("");

  const { colleges: compareColleges, addCollege, removeCollege } = useCompareStore();

  // Fetch featured colleges (top 3 by rating)
  const { data: featuredData, isLoading: isLoadingFeatured } = useQuery<{
    colleges: College[];
  }>({
    queryKey: ["featuredColleges"],
    queryFn: async () => {
      const res = await fetch("/api/colleges?limit=3&sort=rating");
      if (!res.ok) throw new Error("Failed to fetch featured colleges");
      return res.json();
    },
  });

  // Fetch user's saved colleges to show correct bookmark state on cards
  const { data: savedCollegesData } = useQuery<any[]>({
    queryKey: ["savedColleges"],
    queryFn: async () => {
      const res = await fetch("/api/saved");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!session, // Only fetch if logged in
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

  const handleToggleSave = (collegeId: string) => {
    if (!session) {
      router.push(`/login?callbackUrl=/`);
      return;
    }
    toggleSaveMutation.mutate(collegeId);
  };

  const handleToggleCompare = (college: College) => {
    const isComparing = compareColleges.some((c) => c.id === college.id);
    if (isComparing) {
      removeCollege(college.id);
    } else {
      addCollege(college);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/colleges");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="relative py-20 md:py-28 overflow-hidden hero border-b border-border-custom px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Text & Search */}
            <div className="lg:col-span-7 space-y-6 text-left animate-fade-in">
              {/* Tagline Badge */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(37,99,235,0.3)] bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-1.5 text-xs font-semibold text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                Discover Your Academic Future
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary font-800 leading-none">
                Find your <span className="bg-gradient-to-r from-accent to-indigo bg-clip-text text-transparent">perfect college</span>
              </h1>
              
              {/* Subheadline */}
              <p className="text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
                Search and filter through 50+ premium colleges across India by undergraduate fees, placement packages, and ratings.
              </p>

              {/* Large Search Bar */}
              <form onSubmit={handleSearchSubmit} className="mt-8 max-w-xl w-full">
                <div className="search-bar-wrapper flex items-center">
                  <Search className="h-5 w-5 text-text-muted mr-1 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Enter college name, city, or state..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input w-full"
                  />
                  <button
                    type="submit"
                    className="search-button cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Dynamic Floating Mock Card & Image Stack */}
            <div className="lg:col-span-5 relative hidden lg:block animate-fade-in">
              {/* Decorative Glow */}
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-accent to-indigo opacity-30 blur-2xl animate-pulse-slow" />
              
              {/* Visual Stack */}
              <div className="relative rounded-2xl border border-border-custom bg-white p-3 shadow-xl overflow-hidden group">
                <img
                  src="/hero-bg.png"
                  alt="Modern Campus Preview"
                  className="rounded-xl w-full h-[320px] object-cover transition-transform duration-75 group-hover:scale-101"
                />
                
                {/* Floating Glassmorphic Stat overlay */}
                <div className="absolute bottom-6 left-6 right-6 backdrop-blur-md bg-white/75 border border-white/40 rounded-xl p-4 shadow-lg flex items-center justify-between animate-float">
                  <div>
                    <div className="text-xs font-semibold text-text-secondary">Average Package</div>
                    <div className="text-lg font-bold font-mono text-accent mt-0.5">₹12.5 LPA</div>
                  </div>
                  <div className="h-8 w-px bg-text-muted/20" />
                  <div>
                    <div className="text-xs font-semibold text-text-secondary">Highest Package</div>
                    <div className="text-lg font-bold font-mono text-success-custom mt-0.5">₹48.0 LPA</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Stats Strip */}
        <section className="bg-surface border-b border-border-custom py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-3 gap-6">
              
              <div className="stat-item">
                <div className="stat-icon">
                  <GraduationCap className="w-5 h-5 text-accent" />
                </div>
                <span className="stat-number">50+</span>
                <span className="text-xs sm:text-sm text-text-secondary mt-1 font-medium">
                  Verified Colleges
                </span>
              </div>

              <div className="stat-item border-l border-r border-border-custom">
                <div className="stat-icon">
                  <MapPin className="w-5 h-5 text-accent" />
                </div>
                <span className="stat-number">10</span>
                <span className="text-xs sm:text-sm text-text-secondary mt-1 font-medium">
                  Indian States
                </span>
              </div>

              <div className="stat-item">
                <div className="stat-icon">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                </div>
                <span className="stat-number">100%</span>
                <span className="text-xs sm:text-sm text-text-secondary mt-1 font-medium">
                  Curated Data
                </span>
              </div>

            </div>
          </div>
        </section>

        {/* Core Pillars / Marketing Section */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-text-primary">
                Make decisions with absolute confidence
              </h2>
              <p className="text-sm text-text-secondary">
                Our tools are designed to filter out the noise and put precise, reliable data at your fingertips.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Pillar 1 */}
              <div className="feature-card flex flex-col items-center text-center">
                <div className="feature-icon-wrap">
                  <Compass />
                </div>
                <h3 className="text-base font-bold text-text-primary">Granular Search Filters</h3>
                <p className="text-xs text-text-secondary mt-2">
                  Narrow down selections by state, maximum fees, rating, and establishment type in just a few clicks.
                </p>
              </div>

              {/* Pillar 2 */}
              <div className="feature-card flex flex-col items-center text-center">
                <div className="feature-icon-wrap">
                  <BookOpen />
                </div>
                <h3 className="text-base font-bold text-text-primary">Side-by-Side Comparison</h3>
                <p className="text-xs text-text-secondary mt-2">
                  Compare up to 3 colleges side-by-side on metrics like average packages, key recruiters, and curriculum.
                </p>
              </div>

              {/* Pillar 3 */}
              <div className="feature-card flex flex-col items-center text-center">
                <div className="feature-icon-wrap">
                  <Heart />
                </div>
                <h3 className="text-base font-bold text-text-primary">Personal Shortlists</h3>
                <p className="text-xs text-text-secondary mt-2">
                  Create a free student profile to save your favorite colleges and view them in a persistent personalized list.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* Featured Colleges Section */}
        <section className="py-16 bg-surface border-t border-b border-border-custom">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-text-primary">
                  Top Rated Colleges
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Browse our highest recommended institutions across India.
                </p>
              </div>
              <Link
                href="/colleges"
                className="text-xs font-semibold text-accent hover:underline"
              >
                View all colleges &rarr;
              </Link>
            </div>

            {isLoadingFeatured ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="h-[380px] bg-white border border-border-custom rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredData?.colleges?.map((college) => (
                  <CollegeCard
                    key={college.id}
                    college={college}
                    isSaved={savedIds.includes(college.id)}
                    onToggleSave={handleToggleSave}
                    isComparing={compareColleges.some((c) => c.id === college.id)}
                    onToggleCompare={handleToggleCompare}
                    isLoadingSave={toggleSaveMutation.isPending && toggleSaveMutation.variables === college.id}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
      <CompareBar />
    </div>
  );
}
