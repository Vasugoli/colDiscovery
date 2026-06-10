"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useCompareStore } from "@/store/compareStore";
import { College } from "@/types";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CompareBar from "@/components/college/CompareBar";
import { Star, Heart, Check, Plus, Landmark, ArrowLeft, Calendar, Briefcase, Award, MapPin, Trophy } from "lucide-react";

export default function CollegeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  
  const slug = params.slug as string;

  const { colleges: compareColleges, addCollege, removeCollege } = useCompareStore();
  const [activeTab, setActiveTab] = useState("overview");
  const [imgError, setImgError] = useState(false);

  // Section Refs for scroll tracking
  const overviewRef = useRef<HTMLDivElement>(null);
  const coursesRef = useRef<HTMLDivElement>(null);
  const placementsRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  // Fetch single college
  const { data: college, isLoading, error } = useQuery<College>({
    queryKey: ["collegeDetail", slug],
    queryFn: async () => {
      const res = await fetch(`/api/colleges/${slug}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error("404");
        throw new Error("Failed to fetch college details");
      }
      return res.json();
    },
  });

  // Fetch saved colleges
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
  const isSaved = college ? savedIds.includes(college.id) : false;

  // Toggle Save Mutation
  const toggleSaveMutation = useMutation({
    mutationFn: async (collegeId: string) => {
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

  const handleToggleSave = () => {
    if (!session) {
      router.push(`/login?callbackUrl=/colleges/${slug}`);
      return;
    }
    if (college) toggleSaveMutation.mutate(college.id);
  };

  const handleToggleCompare = () => {
    if (!college) return;
    const isComparing = compareColleges.some((c) => c.id === college.id);
    if (isComparing) {
      removeCollege(college.id);
    } else {
      addCollege(college);
    }
  };

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>, tabName: string) => {
    setActiveTab(tabName);
    if (ref.current) {
      const yOffset = -100; // Offset for sticky navbar + tabbar
      const element = ref.current;
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  // Setup intersection observer to update active tab on scroll
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-120px 0px -60% 0px",
      threshold: 0,
    };

    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveTab(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerOptions);

    const sections = [
      { id: "overview", ref: overviewRef },
      { id: "courses", ref: coursesRef },
      { id: "placements", ref: placementsRef },
      { id: "stats", ref: statsRef },
    ];

    sections.forEach((sec) => {
      if (sec.ref.current) observer.observe(sec.ref.current);
    });

    return () => {
      sections.forEach((sec) => {
        if (sec.ref.current) observer.unobserve(sec.ref.current);
      });
    };
  }, [isLoading]);

  // Format currency helpers
  const formatFees = (val: number) => {
    return `\u20B9${(val / 100000).toFixed(2)} Lakhs`;
  };

  const formatPackage = (val: number) => {
    return `\u20B9${(val / 100000).toFixed(2)} LPA`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
          <p className="text-sm text-text-secondary mt-2">Loading college details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !college) {
    if (error?.message === "404") {
      return (
        <div className="min-h-screen flex flex-col bg-transparent">
          <Navbar />
          <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
            <Landmark className="h-16 w-16 text-text-muted mb-4" />
            <h1 className="text-2xl font-bold text-text-primary">College Not Found</h1>
            <p className="text-sm text-text-secondary mt-2">The college you are looking for does not exist or has been removed.</p>
            <Link href="/colleges" className="mt-6 inline-flex items-center gap-1 bg-accent text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-accent-hover transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back to Colleges
            </Link>
          </div>
          <Footer />
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
          <h1 className="text-xl font-bold text-destructive-custom">Error Loading Details</h1>
          <p className="text-sm text-text-secondary mt-1">Please refresh the page or try again later.</p>
        </div>
        <Footer />
      </div>
    );
  }

  const isComparing = compareColleges.some((c) => c.id === college.id);

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />

      <main className="flex-1 flex flex-col pb-20">
        
        {/* Banner Section */}
        <section className="detail-hero py-8 md:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* College Meta Info */}
              <div className="lg:col-span-8 space-y-4">
                <Link
                  href="/colleges"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline transition-all duration-150"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to listings
                </Link>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-accent/10 px-3 py-1 text-xs font-semibold text-accent uppercase tracking-wider">
                      {college.type.toLowerCase()}
                    </span>
                    <span className="rounded-lg bg-surface border border-border-custom px-3 py-1 text-xs font-medium text-text-secondary">
                      {college.state}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary leading-tight">
                    {college.name}
                  </h1>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-secondary">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-text-muted" />
                      {college.location}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="h-4 w-4 text-text-muted" />
                      Established {college.established}
                    </span>
                  </div>
                </div>

                {/* Stat pills row */}
                <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-[#F79009] text-[#F79009]" />
                    <span className="font-mono text-text-primary">{college.rating.toFixed(1)}</span>
                    <span className="text-xs text-text-muted font-mono font-normal">({college.totalRating} reviews)</span>
                  </div>
                  <div className="h-4 w-px bg-border-custom" />
                  <div className="font-mono text-text-primary">
                    {formatFees(college.fees.undergraduate).replace(" Lakhs", "L")}/yr
                    <span className="text-xs text-text-muted font-sans font-normal ml-1">(UG)</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons & Image Card */}
              <div className="lg:col-span-4 flex flex-col gap-4 self-stretch lg:self-auto">
                <div className="flex gap-3 shrink-0">
                  <button
                    onClick={handleToggleSave}
                    disabled={toggleSaveMutation.isPending}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 min-h-[44px] text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer ${
                      isSaved
                        ? "bg-[#12B76A] hover:bg-[#0e9d58] text-white shadow-sm"
                        : "border border-border-custom bg-white text-text-secondary hover:bg-surface hover:text-text-primary hover:border-text-muted"
                    }`}
                  >
                    <Heart className={`h-4.5 w-4.5 ${isSaved ? "fill-current" : ""}`} />
                    {isSaved ? "Saved" : "Save"}
                  </button>

                  <button
                    onClick={handleToggleCompare}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 min-h-[44px] text-sm font-semibold transition-all cursor-pointer ${
                      isComparing
                        ? "bg-accent text-white hover:bg-accent-hover shadow-sm"
                        : "border border-border-custom bg-white text-text-secondary hover:bg-surface hover:text-text-primary hover:border-text-muted"
                    }`}
                  >
                    {isComparing ? (
                      <>
                        <Check className="h-4.5 w-4.5" />
                        Comparing
                      </>
                    ) : (
                      <>
                        <Plus className="h-4.5 w-4.5" />
                        Compare
                      </>
                    )}
                  </button>
                </div>

                <div className="relative rounded-xl overflow-hidden border border-border-custom bg-white/70 backdrop-blur-md p-1.5 shadow-sm hover:shadow-md transition-all duration-300 hidden lg:block hover:scale-[1.01]">
                  {college.imageUrl && !imgError ? (
                    <img
                      src={college.imageUrl}
                      alt={college.name}
                      onError={() => setImgError(true)}
                      className="rounded-lg w-full h-[160px] object-cover"
                    />
                  ) : (
                    <div className="flex h-[160px] w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 text-accent rounded-lg">
                      <Landmark className="h-12 w-12 opacity-45 animate-pulse-slow" />
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Sticky Tab Bar */}
        <section className="detail-tab-bar">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8 overflow-x-auto scrollbar-none h-12 items-center">
              {[
                { id: "overview", name: "Overview", ref: overviewRef },
                { id: "courses", name: "Courses Offered", ref: coursesRef },
                { id: "placements", name: "Placements", ref: placementsRef },
                { id: "stats", name: "Key Stats", ref: statsRef },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => scrollToSection(tab.ref, tab.id)}
                  className={`detail-tab-button cursor-pointer ${
                    activeTab === tab.id ? "detail-tab-button-active" : ""
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Content Details Sections */}
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-16">
          
          {/* Section 1: Overview */}
          <div id="overview" ref={overviewRef} className="scroll-mt-32 space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Overview</h2>
            <div className="detail-card max-w-4xl">
              <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                {college.overview}
              </p>
            </div>
          </div>

          {/* Section 2: Courses */}
          <div id="courses" ref={coursesRef} className="scroll-mt-32 space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Courses Offered</h2>
            <div className="detail-card space-y-4">
              <p className="text-xs text-text-secondary">
                The college offers the following curriculum programs for the current academic session:
              </p>
              <div className="flex flex-wrap gap-2.5">
                {college.courses.map((course, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-lg bg-surface border border-border-custom px-3.5 py-2.5 text-xs font-semibold text-text-primary hover:border-accent hover:bg-accent-light transition-all duration-150"
                  >
                    {course}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Placements */}
          <div id="placements" ref={placementsRef} className="scroll-mt-32 space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Placements & Career Records</h2>
            <div className="space-y-6">
              {/* Placements Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                
                {/* Avg Package */}
                <div className="placement-card">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-light text-accent mb-3">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Average Package</span>
                  <span className="mt-1 text-2xl font-extrabold font-mono text-text-primary">
                    {formatPackage(college.placements.averagePackage)}
                  </span>
                </div>

                {/* Highest Package */}
                <div className="placement-card">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] mb-3">
                    <Award className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Highest Package</span>
                  <span className="mt-1 text-2xl font-extrabold font-mono text-[#2563EB]">
                    {formatPackage(college.placements.highestPackage)}
                  </span>
                </div>

                {/* Recruiters count */}
                <div className="placement-card sm:col-span-2 md:col-span-1">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-light text-accent mb-3">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Key Recruiters</span>
                  <span className="mt-1 text-2xl font-extrabold font-mono text-text-primary">
                    {college.placements.topRecruiters.length}+
                  </span>
                </div>

              </div>

              {/* Recruiters list */}
              <div className="detail-card space-y-4">
                <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Top Hiring Companies</h3>
                <div className="flex flex-wrap gap-2">
                  {college.placements.topRecruiters.map((recru, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-lg border border-border-custom bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary hover:border-accent transition-colors duration-150"
                    >
                      {recru}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Key Stats */}
          <div id="stats" ref={statsRef} className="scroll-mt-32 space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Key Stats</h2>
            <div className="detail-card p-0 overflow-hidden">
              <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border-custom">
                
                <div className="detail-stat-row">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Type</dt>
                  <dd className="text-sm font-medium text-text-primary">{college.type}</dd>
                </div>

                <div className="detail-stat-row">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Location</dt>
                  <dd className="text-sm font-medium text-text-primary">{college.location}</dd>
                </div>

                <div className="detail-stat-row border-t border-border-custom">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Established</dt>
                  <dd className="text-sm font-semibold font-mono text-text-primary">{college.established}</dd>
                </div>

                <div className="detail-stat-row border-t border-border-custom">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">UG Annual Fees</dt>
                  <dd className="text-sm font-semibold font-mono text-text-primary">{formatFees(college.fees.undergraduate)}</dd>
                </div>

                <div className="detail-stat-row border-t border-border-custom">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">PG Annual Fees</dt>
                  <dd className="text-sm font-semibold font-mono text-text-primary">{formatFees(college.fees.postgraduate)}</dd>
                </div>

                <div className="detail-stat-row border-t border-border-custom">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Courses Offered</dt>
                  <dd className="text-sm font-semibold font-mono text-text-primary">{college.courses.length} Programs</dd>
                </div>

              </dl>
            </div>
          </div>

        </div>

      </main>

      <Footer />
      <CompareBar />
    </div>
  );
}
