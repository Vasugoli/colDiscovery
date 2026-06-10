"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCompareStore } from "@/store/compareStore";
import { Menu, X, Bookmark, GitCompare, Landmark, LogOut, User } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const compareColleges = useCompareStore((state) => state.colleges);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { name: "Colleges", href: "/colleges", icon: Landmark },
    {
      name: "Compare",
      href: "/colleges/compare",
      icon: GitCompare,
      badge: compareColleges.length > 0 ? compareColleges.length : undefined,
    },
    { name: "Saved", href: "/saved", icon: Bookmark, protected: true },
  ];

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const isActive = (href: string) => pathname === href;

  return (
    <nav className={`navbar ${scrolled ? "navbar-scrolled" : "navbar-default"} w-full`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          {/* Logo */}
          <div className="flex">
            <Link href="/" className="flex flex-shrink-0 items-center gap-2">
              <Landmark className="h-6 w-6 text-accent" />
              <span className="text-xl font-bold tracking-tight text-text-primary">
                ColDiscovery
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex md:space-x-8 items-center">
            {navLinks.map((link) => {
              if (link.protected && !session) return null;
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 px-1 pt-1 text-sm font-medium transition-colors duration-150 ${
                    isActive(link.href)
                      ? "nav-link-active"
                      : "border-b-2 border-transparent text-text-secondary hover:border-text-muted hover:text-text-primary"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.name}
                  {link.badge !== undefined && (
                    <span className="ml-1 inline-flex items-center rounded-full bg-accent-light px-1.5 py-0.5 text-xs font-medium font-mono text-accent">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Desktop Auth State */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            {status === "loading" ? (
              <div className="h-8 w-24 animate-pulse rounded-md bg-surface" />
            ) : session ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {session.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "Avatar"}
                      className="h-8 w-8 rounded-full border border-border-custom"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-light text-accent border border-border-custom">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                  <span className="text-sm font-medium text-text-secondary">
                    {session.user?.name || "Student"}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-custom bg-white px-3 py-1.5 text-sm font-medium text-text-secondary transition-colors duration-150 hover:bg-surface hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors duration-150"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-secondary hover:bg-surface hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="border-b border-border-custom bg-white/95 backdrop-blur-md md:hidden">
          <div className="space-y-1 pb-3 pt-2 px-4">
            {navLinks.map((link) => {
              if (link.protected && !session) return null;
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium transition-colors duration-150 ${
                    isActive(link.href)
                      ? "bg-accent-light text-accent"
                      : "text-text-secondary hover:bg-surface hover:text-text-primary"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {link.name}
                  {link.badge !== undefined && (
                    <span className="ml-auto inline-flex items-center rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium font-mono text-accent">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-border-custom pb-4 pt-4 px-4">
            {session ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {session.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "Avatar"}
                      className="h-10 w-10 rounded-full border border-border-custom"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-light text-accent border border-border-custom">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <div className="text-base font-medium text-text-primary">
                      {session.user?.name || "Student"}
                    </div>
                    <div className="text-sm font-medium text-text-muted">
                      {session.user?.email}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-border-custom bg-white py-2 text-base font-medium text-text-secondary transition-colors duration-150 hover:bg-surface hover:text-text-primary cursor-pointer"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center rounded-md border border-border-custom bg-white py-2 text-base font-medium text-text-secondary hover:bg-surface"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center rounded-md bg-accent py-2 text-base font-medium text-white hover:bg-accent-hover"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
