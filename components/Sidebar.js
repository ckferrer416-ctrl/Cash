"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/collections", label: "Collections" },
  { href: "/particulars", label: "Particulars" },
  { href: "/offices", label: "Offices" },
  { href: "/reports", label: "Reports" },
];

export default function Sidebar({ isAdmin }) {
  const pathname = usePathname();
  const links = isAdmin ? [...LINKS, { href: "/users", label: "Users" }] : LINKS;

  return (
    <nav className="relative flex w-56 shrink-0 flex-col bg-ink-soft/0 bg-seal-dark text-white">
      <div className="absolute inset-y-0 left-0 w-1 bg-brass" aria-hidden="true" />
      <div className="flex items-center gap-3 px-5 pb-5 pt-7">
        <img src="/marina-logo.png" alt="MARINA" className="h-10 w-auto shrink-0" />
        <div>
          <p className="font-display text-lg leading-tight text-white">Cash Collection</p>
          <p className="text-[11px] uppercase tracking-wider text-white/50">Maritime Industry Authority</p>
        </div>
      </div>
      <ul className="flex-1 space-y-0.5 px-3">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`block rounded-md px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-white/10 font-medium text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center gap-2 px-5 py-4">
        <img src="/bagong-pilipinas-logo.png" alt="Bagong Pilipinas" className="h-8 w-auto shrink-0" />
        <p className="text-[11px] text-white/40">
          Modernized from the legacy CASHV5 desktop system.
        </p>
      </div>
    </nav>
  );
}
