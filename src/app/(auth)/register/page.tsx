"use client";

import React from "react";
import RegisterForm from "@/components/auth/RegisterForm";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Landmark } from "lucide-react";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex flex-1 flex-col justify-center py-12 sm:px-6 lg:px-8 dot-grid">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center gap-2 items-center text-accent">
            <Landmark className="h-8 w-8" />
            <span className="text-2xl font-bold tracking-tight text-text-primary">ColDiscovery</span>
          </div>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white px-4 py-8 shadow-md border border-border-custom rounded-xl sm:px-10">
            <RegisterForm />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
