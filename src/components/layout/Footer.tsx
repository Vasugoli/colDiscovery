"use client";

import React from "react";
import Link from "next/link";
import { Landmark } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-border-custom bg-surface py-8 text-text-secondary">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-accent" />
            <span className="font-bold text-text-primary tracking-tight">ColDiscovery</span>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm justify-center">
            <Link href="/colleges" className="hover:text-text-primary transition-colors duration-150">
              Browse Colleges
            </Link>
            <Link href="/colleges/compare" className="hover:text-text-primary transition-colors duration-150">
              Compare Engine
            </Link>
            <Link href="/saved" className="hover:text-text-primary transition-colors duration-150">
              Saved List
            </Link>
            <a href="#" className="hover:text-text-primary transition-colors duration-150">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-text-primary transition-colors duration-150">
              Terms of Use
            </a>
          </div>

          {/* Copyright */}
          <div className="text-xs text-text-muted text-center md:text-right">
            &copy; {currentYear} ColDiscovery Platform. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
