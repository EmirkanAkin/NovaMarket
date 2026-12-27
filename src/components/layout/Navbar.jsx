import {
  ArrowRightOnRectangleIcon, ClipboardDocumentListIcon, Cog6ToothIcon, HeartIcon, MoonIcon, ShoppingBagIcon, SunIcon, UserIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useTheme } from "../../contexts/ThemeContext";
import { formatMoney } from "../../lib/format";

const navLink = ({ isActive }) =>
  `text-sm font-bold transition-colors hover:text-indigo-600 dark:hover:text-indigo-400 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "muted"}`;

function AccountMenu() {
  const { user, name, isAdmin, isDemo, balance, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => !box.current?.contains(event.target) && setOpen(false);
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { to: "/profile", label: "Profilim", icon: UserIcon },
    { to: "/orders", label: "Siparişlerim", icon: ClipboardDocumentListIcon },
    { to: "/favorites", label: "Favorilerim", icon: HeartIcon },
    ...(isDemo ? [{ to: "/panel", label: "Yönetim paneli", icon: Cog6ToothIcon }] : []),
    ...(isAdmin ? [{ to: "/admin", label: "Yönetim paneli", icon: Cog6ToothIcon }] : []),
  ];
  const item = "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold hover:bg-indigo-50 dark:hover:bg-gray-800";

  return (
    <div ref={box} className="relative">
      <button type="button" className="btn btn-dark px-3 sm:px-4" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Hesap menüsü">
        <UserIcon className="size-5" />
        <span className="hidden sm:inline">Hesabım</span>
      </button>
      {open && (
        <div className="card absolute top-full right-0 z-10 mt-2 w-64 p-2 shadow-2xl">
          <div className="mb-1 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="truncate font-bold">{name || "Hesabım"}</p>
            <p className="muted truncate text-xs">{isDemo ? "Gece silinir" : user.email}</p>
            <p className="mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">Bonus: {formatMoney(balance)}</p>
          </div>
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={item}>
              <Icon className="size-5 text-indigo-500" /> {label}
            </Link>
          ))}
          <button
            type="button"
            className={`${item} text-red-600 dark:text-red-400`}
            onClick={async () => {
              setOpen(false);
              await logout();
              navigate("/");
            }}
          >
            <ArrowRightOnRectangleIcon className="size-5" /> Çıkış yap
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar({ onCartOpen }) {
  const { user, loading } = useAuth();
  const { count } = useCart();
  const { isDark, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/95 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/95">
      <nav aria-label="Ana menü" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-20">
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-2" aria-label="NovaMarket ana sayfa">
            <img src="/favicon.svg" alt="" className="size-9" />
            <span className="hidden text-xl font-black tracking-tighter italic min-[400px]:inline md:text-2xl">
              NOVA<span className="text-indigo-600 dark:text-indigo-400">MARKET</span>
            </span>
          </Link>
          <div className="hidden items-center gap-7 lg:flex">
            <NavLink to="/" end className={navLink}>Mağaza</NavLink>
            <NavLink to="/favorites" className={navLink}>Favorilerim</NavLink>
            <NavLink to="/support" className={navLink}>Destek</NavLink>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="icon-btn" onClick={toggle} aria-label={isDark ? "Açık temaya geç" : "Koyu temaya geç"}>
            {isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
          </button>
          <button type="button" className="icon-btn relative" onClick={onCartOpen} aria-label={`Sepeti aç, ${count} ürün`}>
            <ShoppingBagIcon className="size-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </button>
          {user ? (
            <AccountMenu />
          ) : (
            <Link to="/login" className={`btn btn-dark px-3 whitespace-nowrap sm:px-5 ${loading ? "invisible" : ""}`}>
              Giriş yap
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
