import React from "react";
import WulingLogo from "./WulingLogo";

export function AppBootSkeleton() {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col animate-fade">
      <header className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <WulingLogo className="h-5 w-auto object-contain opacity-90" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-20 rounded-xl skeleton" />
            <div className="h-8 w-24 rounded-xl skeleton" />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 py-10 space-y-8">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="h-6 w-48 rounded-full skeleton" />
            <div className="h-10 w-4/5 rounded-xl skeleton" />
            <div className="h-10 w-3/5 rounded-xl skeleton" />
            <div className="h-20 w-full rounded-xl skeleton" />
            <div className="flex gap-3 pt-2">
              <div className="h-10 w-40 rounded-xl skeleton" />
              <div className="h-10 w-36 rounded-xl skeleton" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="aspect-[16/9] w-full rounded-xl skeleton" />
              <div className="h-5 w-1/2 rounded-lg skeleton" />
              <div className="h-4 w-full rounded-lg skeleton" />
              <div className="grid grid-cols-3 gap-2">
                <div className="h-12 rounded-xl skeleton" />
                <div className="h-12 rounded-xl skeleton" />
                <div className="h-12 rounded-xl skeleton" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function DashboardCardsSkeleton({ count = 4 }) {
  return (
    <div className="space-y-6 animate-fade">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded skeleton" />
              <div className="w-8 h-8 rounded-lg skeleton" />
            </div>
            <div className="h-7 w-28 rounded-lg skeleton" />
            <div className="h-3 w-36 rounded skeleton" />
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="h-5 w-52 rounded-lg skeleton" />
        <div className="space-y-2.5">
          <div className="h-10 w-full rounded-xl skeleton" />
          <div className="h-10 w-full rounded-xl skeleton" />
          <div className="h-10 w-full rounded-xl skeleton" />
        </div>
      </div>
    </div>
  );
}

export function EmployeePortalSkeleton() {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col animate-fade">
      <header className="bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <WulingLogo className="h-5 w-auto object-contain opacity-90" />
          <div className="h-8 w-44 rounded-xl skeleton" />
          <div className="h-8 w-24 rounded-xl skeleton" />
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-8 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl skeleton shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-5 w-48 rounded-lg skeleton" />
            <div className="h-3.5 w-64 rounded skeleton" />
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <div className="h-3.5 w-28 rounded skeleton" />
            <div className="h-8 w-20 rounded-lg skeleton" />
            <div className="h-3 w-36 rounded skeleton" />
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <div className="h-3.5 w-32 rounded skeleton" />
            <div className="h-8 w-24 rounded-lg skeleton" />
            <div className="h-2 w-full rounded-full skeleton" />
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <div className="h-3.5 w-28 rounded skeleton" />
            <div className="h-8 w-20 rounded-lg skeleton" />
            <div className="h-3 w-32 rounded skeleton" />
          </div>
        </div>
      </main>
    </div>
  );
}
