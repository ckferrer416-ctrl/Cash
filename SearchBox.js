"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function SearchBox({ placeholder = "Search...", paramName = "q" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <input
      placeholder={placeholder}
      defaultValue={searchParams.get(paramName) || ""}
      onKeyDown={(e) => {
        if (e.key !== "Enter") return;
        const params = new URLSearchParams(searchParams.toString());
        const value = e.currentTarget.value;
        if (value) params.set(paramName, value);
        else params.delete(paramName);
        router.push(`${pathname}?${params.toString()}`);
      }}
      className="w-72 rounded-md border border-rule bg-white px-3 py-1.5 text-sm outline-none focus:border-seal"
    />
  );
}
