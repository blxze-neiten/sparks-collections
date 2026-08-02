import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoutButton } from "@/components/logout-button";
import NotificationBell from "@/components/notification-bell";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center px-4">
        <Link href="/dashboard" className="mr-6 flex items-center space-x-2">
          <span className="text-xl font-bold text-primary">
            Sparks Collections
          </span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <NotificationBell />
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
