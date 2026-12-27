import {
  collection, doc, getDocs, limit, limitToLast, onSnapshot, orderBy, query, serverTimestamp, updateDoc, writeBatch,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import FormError from "../../components/ui/FormError";
import Spinner from "../../components/ui/Spinner";
import { db } from "../../firebase/firestore";
import { formatTime } from "../../lib/format";

const STATUS = { open: "Yanıt bekliyor", answered: "Yanıtlandı", resolved: "Çözüldü" };
const DOT = { open: "bg-red-500", answered: "bg-amber-500", resolved: "bg-green-500" };

async function removeChat(id) {
  // Bir toplu işlem en fazla 500 belge silebilir.
  for (;;) {
    const messages = await getDocs(query(collection(db, "chats", id, "messages"), limit(400)));
    const batch = writeBatch(db);
    messages.docs.forEach((item) => batch.delete(item.ref));
    if (messages.size < 400) batch.delete(doc(db, "chats", id));
    await batch.commit();
    if (messages.size < 400) return;
  }
}

function Conversation({ chat, onRemoved }) {
  const [messages, setMessages] = useState(null);
  const [reply, setReply] = useState("");
  const list = useRef(null);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "chats", chat.id, "messages"), orderBy("createdAt"), limitToLast(100)),
        (snapshot) => setMessages(snapshot.docs.map((item) => ({ id: item.id, ...item.data({ serverTimestamps: "estimate" }) }))),
        () => toast.error("Mesajlar yüklenemedi."),
      ),
    [chat.id],
  );
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages]);

  const send = async (event) => {
    event.preventDefault();
    const text = reply.trim();
    if (!text) return;
    setReply("");
    try {
      const batch = writeBatch(db);
      batch.set(doc(collection(db, "chats", chat.id, "messages")), { text, sender: "admin", createdAt: serverTimestamp() });
      batch.update(doc(db, "chats", chat.id), { status: "answered", lastText: text, lastSender: "admin", lastAt: serverTimestamp() });
      await batch.commit();
    } catch {
      setReply(text);
      toast.error("Yanıt gönderilemedi.");
    }
  };
  const setStatus = (status) => updateDoc(doc(db, "chats", chat.id), { status }).catch(() => toast.error("Durum değiştirilemedi."));
  const remove = async () => {
    if (!window.confirm("Bu sohbet kalıcı olarak silinsin mi?")) return;
    try {
      await removeChat(chat.id);
      onRemoved();
    } catch {
      toast.error("Sohbet silinemedi.");
    }
  };

  return (
    <section className="card flex h-[34rem] flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-800">
        <h2 className="min-w-0 truncate font-bold">{chat.userEmail}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => setStatus(chat.status === "resolved" ? "open" : "resolved")} className="btn btn-quiet">
            {chat.status === "resolved" ? "Yeniden aç" : "Çözüldü"}
          </button>
          <button type="button" onClick={remove} className="btn btn-danger">Sil</button>
        </div>
      </header>
      <ul ref={list} className="grow space-y-3 overflow-y-auto bg-gray-50 p-4 dark:bg-gray-950">
        {messages?.map((message) => (
          <li key={message.id} className={`flex flex-col ${message.sender === "admin" ? "items-end" : "items-start"}`}>
            <p className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm break-words whitespace-pre-wrap ${message.sender === "admin" ? "bg-indigo-600 text-white" : "bg-white shadow-sm dark:bg-gray-800"}`}>
              {message.text}
            </p>
            <span className="muted mt-1 text-xs">{formatTime(message.createdAt)}</span>
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="flex gap-2 p-3">
        <input value={reply} onChange={(event) => setReply(event.target.value)} maxLength={1000} aria-label="Yanıtın" placeholder="Yanıt yaz…" className="field" />
        <button type="submit" disabled={!reply.trim()} className="btn btn-primary">Gönder</button>
      </form>
    </section>
  );
}

export default function ChatsPanel() {
  const [chats, setChats] = useState(null);
  const [selected, setSelected] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "chats"), orderBy("lastAt", "desc"), limit(50)),
        (snapshot) => setChats(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
        () => setFailed(true),
      ),
    [],
  );

  if (failed) return <FormError>Destek talepleri yüklenemedi. Sayfayı yenile.</FormError>;
  if (!chats) return <Spinner />;
  if (chats.length === 0) return <p className="card muted p-8 text-center text-sm">Destek talebi yok.</p>;
  const chat = chats.find((item) => item.id === selected) ?? chats[0];
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
      <ul className="card max-h-[34rem] divide-y divide-gray-200 overflow-y-auto dark:divide-gray-800">
        {chats.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setSelected(item.id)}
              aria-current={item.id === chat.id}
              className={`w-full p-4 text-left ${item.id === chat.id ? "bg-indigo-50 dark:bg-indigo-950/40" : "hover:bg-gray-50 dark:hover:bg-gray-800/50"}`}
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <span className={`size-2 shrink-0 rounded-full ${DOT[item.status]}`} />
                <span className="truncate">{item.userEmail}</span>
              </span>
              <span className="muted mt-1 block truncate text-sm">{item.lastText}</span>
              <span className="muted mt-1 block text-xs">{STATUS[item.status]} · {formatTime(item.lastAt)}</span>
            </button>
          </li>
        ))}
      </ul>
      <Conversation key={chat.id} chat={chat} onRemoved={() => setSelected(null)} />
    </div>
  );
}
