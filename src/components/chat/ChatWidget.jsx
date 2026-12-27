import { ChatBubbleLeftRightIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense, useEffect, useState } from "react";

const ChatPanel = lazy(() => import("./ChatPanel"));

export default function ChatWidget() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-live-chat", onOpen);
    return () => window.removeEventListener("open-live-chat", onOpen);
  }, []);

  return (
    <div className="fixed right-4 bottom-20 z-50 flex flex-col items-end md:right-8 md:bottom-8">
      <Suspense fallback={null}>
        <AnimatePresence>{open && <ChatPanel key="sohbet" onClose={() => setOpen(false)} />}</AnimatePresence>
      </Suspense>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Destek sohbetini kapat" : "Destek sohbetini aç"}
        className="flex size-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl transition-colors hover:bg-indigo-700"
      >
        {open ? <XMarkIcon className="size-6" /> : <ChatBubbleLeftRightIcon className="size-6" />}
      </button>
    </div>
  );
}
