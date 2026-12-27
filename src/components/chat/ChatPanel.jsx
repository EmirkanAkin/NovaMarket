import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { collection, doc, limitToLast, onSnapshot, orderBy, query, serverTimestamp, writeBatch } from "firebase/firestore";
import { m } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../firebase/firestore";
import { autoReply } from "../../lib/autoReply";
import { formatTime } from "../../lib/format";

const HISTORY = 50;

function Bubble({ message }) {
  const mine = message.sender === "user";
  return (
    <li className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <p
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap ${
          mine ? "bg-indigo-600 text-white" : "bg-white text-gray-800 shadow-sm dark:bg-gray-800 dark:text-gray-100"
        }`}
      >
        {message.text}
      </p>
      <span className="muted mt-1 text-xs">
        {mine ? "Sen" : message.sender === "bot" ? "Otomatik yanıt" : "Destek ekibi"}
        {message.createdAt && ` · ${formatTime(message.createdAt)}`}
      </span>
    </li>
  );
}

export default function ChatPanel({ onClose }) {
  const { user, isDemo } = useAuth();
  // Deneme hesabı ekibe yazamaz; misafir gibi yalnız hazır yanıtları görür.
  const uid = isDemo ? undefined : user?.uid;
  const [remote, setRemote] = useState([]);
  const [local, setLocal] = useState([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const end = useRef(null);

  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(
      query(collection(db, "chats", uid, "messages"), orderBy("createdAt"), limitToLast(HISTORY)),
      (snapshot) => setRemote(snapshot.docs.map((item) => ({ id: item.id, ...item.data({ serverTimestamps: "estimate" }) }))),
      () => setError("Sohbet yüklenemedi."),
    );
  }, [uid]);

  // Otomatik yanıtlar yalnız bu pencerede yaşar; sunucuya temsilci adıyla yazılmaz.
  const messages = [...(uid ? remote : []), ...local].sort((a, b) => (a.createdAt?.toMillis?.() ?? a.createdAt) - (b.createdAt?.toMillis?.() ?? b.createdAt));

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  const send = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setError("");
    const now = Date.now();
    const reply = autoReply(text);

    if (!uid) {
      setInput("");
      setLocal((previous) => [
        ...previous,
        { id: `${now}-user`, sender: "user", text, createdAt: now },
        {
          id: `${now}-bot`, sender: "bot", createdAt: now + 1,
          text: reply ?? "Bunu ben yanıtlayamıyorum. Destek ekibine yazmak için kendi hesabınla giriş yapmalısın.",
        },
      ]);
      return;
    }
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, "chats", uid), {
        userEmail: user.email, status: "open", lastText: text, lastSender: "user", lastAt: serverTimestamp(),
      });
      batch.set(doc(collection(db, "chats", uid, "messages")), { text, sender: "user", createdAt: serverTimestamp() });
      setInput("");
      await batch.commit();
      const answered = remote.some((message) => message.sender === "admin");
      if (reply && !answered) {
        const at = Date.now() + 1;
        setLocal((previous) => [...previous, { id: `${at}-bot`, sender: "bot", text: reply, createdAt: at }]);
      }
    } catch {
      setInput(text);
      setError("Mesaj gönderilemedi. Birkaç saniye sonra yeniden dene.");
    }
  };

  return (
    <m.section
      role="dialog"
      aria-label="Destek sohbeti"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.2 }}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="mb-3 flex h-[min(28rem,65vh)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-gray-200 bg-gray-50 shadow-2xl sm:w-96 dark:border-gray-800 dark:bg-gray-950"
    >
      <header className="bg-indigo-600 px-5 py-4 text-white">
        <h2 className="font-bold">Destek</h2>
        <p className="text-xs text-indigo-100">{uid ? "Mesajın kaydedilir; ekip yanıtlayınca burada görürsün." : "Sık sorulanlara hemen yanıt verir."}</p>
      </header>
      <ul className="grow space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 && (
          <Bubble message={{ sender: "bot", text: "Merhaba! Kargo, iade ya da bonus hakkında sorabilirsin." }} />
        )}
        {messages.map((message) => <Bubble key={message.id} message={message} />)}
        <li ref={end} />
      </ul>
      {!uid && (
        <p className="muted px-4 pb-2 text-xs">
          Ekiple yazışmak için <Link to="/login" onClick={onClose} className="font-bold text-indigo-600 underline dark:text-indigo-400">{isDemo ? "kendi hesabınla giriş yap" : "giriş yap"}</Link>.
        </p>
      )}
      {error && <p role="alert" className="px-4 pb-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={1000}
          autoFocus
          aria-label="Mesajın"
          placeholder="Mesajını yaz…"
          className="field"
        />
        <button type="submit" disabled={!input.trim()} aria-label="Gönder" className="btn btn-primary shrink-0 px-3.5">
          <PaperAirplaneIcon className="size-5" />
        </button>
      </form>
    </m.section>
  );
}
