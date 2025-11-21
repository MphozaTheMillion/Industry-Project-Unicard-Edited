
import { Header } from "@/components/shared/header";
import React from "react";

export default function TechnicianLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
