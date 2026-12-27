import { ClipboardDocumentListIcon, HeartIcon, HomeIcon, UserIcon } from "@heroicons/react/24/outline";
import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Mağaza", icon: HomeIcon },
  { to: "/favorites", label: "Favoriler", icon: HeartIcon },
  { to: "/orders", label: "Siparişler", icon: ClipboardDocumentListIcon },
  { to: "/profile", label: "Profil", icon: UserIcon },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Alt menü"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-gray-800 dark:bg-gray-950/95"
    >
      {LINKS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? "text-indigo-600 dark:text-indigo-400" : "muted"}`
          }
        >
          <Icon className="size-6" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
