"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import {
  HistoryIcon,
  HomeIcon,
  MenuIcon,
  PlaylistIcon,
  SearchIcon,
  StudioIcon,
  SubscriptionsIcon,
  UploadIcon,
} from "@/components/Icons";

const navLinks = [
  { href: "/home", label: "Home", Icon: HomeIcon },
  { href: "/subscriptions", label: "Subscriptions", Icon: SubscriptionsIcon },
  { href: "/playlists", label: "Playlists", Icon: PlaylistIcon },
  { href: "/history", label: "History", Icon: HistoryIcon },
  { href: "/studio", label: "Studio", Icon: StudioIcon },
];

type HeaderProps = {
  user: { name: string; avatarUrl: string; channelId: string | null };
  initialQuery?: string;
};

export function Header({ user, initialQuery = "" }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#303030] bg-[#0f0f0f]/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-3 sm:px-5">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          className="rounded-full p-2 text-[#f1f1f1] hover:bg-[#272727]"
        >
          <MenuIcon className="h-5 w-5" />
        </button>

        <Link href="/home" className="flex shrink-0 items-center gap-1.5" aria-label="TubeRef home">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ff0033] text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          </span>
          <span className="hidden text-base font-bold tracking-tight sm:inline">TubeRef</span>
        </Link>

        <form
          className="relative mx-auto w-full max-w-xl"
          onSubmit={(event) => {
            event.preventDefault();
            const term = query.trim();
            router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
          }}
          role="search"
        >
          <label htmlFor="global-search" className="sr-only">
            Search videos and channels
          </label>
          <input
            id="global-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search videos and channels"
            className="w-full rounded-full border border-[#303030] bg-[#121212] py-2 pl-4 pr-11 text-sm outline-none placeholder:text-[#888] focus:border-[#ff4d6d]"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-[#272727] p-1.5 hover:bg-[#3f3f3f]"
          >
            <SearchIcon className="h-4 w-4" />
          </button>
        </form>

        <Link
          href="/upload"
          className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#272727] px-3 py-2 text-sm font-medium hover:bg-[#3f3f3f] sm:flex"
        >
          <UploadIcon className="h-4 w-4" />
          Upload
        </Link>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Account menu"
            aria-expanded={menuOpen}
            className="rounded-full"
          >
            <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-lg border border-[#303030] bg-[#212121] py-1 shadow-xl">
              <div className="border-b border-[#303030] px-4 py-3">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                {user.channelId && (
                  <Link
                    href={`/channel/${user.channelId}`}
                    onClick={() => setMenuOpen(false)}
                    className="text-xs text-[#ff4d6d] hover:underline"
                  >
                    View your channel
                  </Link>
                )}
              </div>
              {navLinks.map(({ href, label, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-[#303030]"
                >
                  <Icon className="h-4 w-4 text-[#aaa]" />
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={logout}
                className="w-full border-t border-[#303030] px-4 py-2 text-left text-sm text-[#ff8095] hover:bg-[#303030]"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-[#303030] bg-[#181818] px-3 py-2 sm:hidden" aria-label="Primary">
          <div className="flex gap-2 overflow-x-auto">
            {navLinks.map(({ href, label, Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                    active ? "bg-[#ff0033] text-white" : "bg-[#272727] hover:bg-[#3f3f3f]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              );
            })}
            <Link href="/upload" onClick={() => setMenuOpen(false)} className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#272727] px-3 py-1.5 text-xs">
              <UploadIcon className="h-3.5 w-3.5" />
              Upload
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
