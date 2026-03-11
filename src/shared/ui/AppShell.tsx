"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { label: "Simulator", href: "/simulator" },
  { label: "Flags", href: "/flags" },
  { label: "Experiments", href: "/experiments" },
  { label: "Audit Log", href: "/audit" },
  { label: "Settings", href: "/settings" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#E6EDF3]">
      <div className="flex min-h-screen">
        <aside className="hidden w-[260px] shrink-0 border-r border-[#1F2730] bg-[#0A0F15] lg:flex lg:flex-col">
          <div className="border-b border-[#1F2730] px-6 py-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#8B949E]">
              FlagForge
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-white">
              Control Plane
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#8B949E]">
              Feature delivery, rollout control and experiment visibility.
            </p>
          </div>

          <nav className="flex-1 px-4 py-6">
            <div className="space-y-2">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#11161D] text-white border border-[#27313C]"
                        : "text-[#8B949E] hover:bg-[#11161D] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="border-t border-[#1F2730] px-6 py-5">
            <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8B949E]">
                Active Environment
              </p>
              <p className="mt-2 text-sm font-semibold text-white">Production</p>
              <p className="mt-1 text-sm text-[#8B949E]">
                Workspace: Northstar Labs
              </p>
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="border-b border-[#1F2730] bg-[#0B0F14]/80 px-5 py-4 backdrop-blur lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#8B949E]">
                  Feature Management Platform
                </p>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  {getPageTitle(pathname)}
                </h2>
              </div>

              <div className="rounded-full border border-[#27313C] bg-[#11161D] px-4 py-2 text-sm text-[#C9D1D9]">
                Matheus Scotini
              </div>
            </div>
          </header>

          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}

function getPageTitle(pathname: string) {
  if (pathname.startsWith("/simulator")) return "Simulator";
  if (pathname.startsWith("/flags")) return "Feature Flags";
  if (pathname.startsWith("/experiments")) return "Experiments";
  if (pathname.startsWith("/audit")) return "Audit Log";
  if (pathname.startsWith("/settings")) return "Settings";
  return "FlagForge";
}