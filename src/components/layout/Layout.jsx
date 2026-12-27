import { m } from "framer-motion";
import { Suspense, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "./BottomNav";
import CartDrawer from "../order/CartDrawer";
import ChatWidget from "../chat/ChatWidget";
import ErrorBoundary from "./ErrorBoundary";
import Footer from "./Footer";
import Navbar from "./Navbar";
import ScrollToTop from "./ScrollToTop";
import Spinner from "../ui/Spinner";

export default function Layout() {
  const [cartOpen, setCartOpen] = useState(false);
  const { pathname } = useLocation();
  // Panellerin sekmeleri aynı sayfadır: geçişte veriler yeniden indirilmez.
  const panel = /^\/(admin|panel)(?=\/|$)/.exec(pathname)?.[0];
  const page = panel ?? pathname;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#icerik" className="sr-only z-[100] rounded-xl bg-indigo-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        İçeriğe geç
      </a>
      <ScrollToTop />
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <main id="icerik" className="mx-auto w-full max-w-7xl grow px-4 py-8 pb-28 sm:px-6 md:py-12">
        <ErrorBoundary key={page}>
          <Suspense fallback={<Spinner />}>
            <m.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              <Outlet />
            </m.div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BottomNav />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      {!panel && (
        <ErrorBoundary silent>
          <ChatWidget />
        </ErrorBoundary>
      )}
    </div>
  );
}
