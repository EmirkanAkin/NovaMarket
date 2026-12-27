import { useEffect, useRef } from "react";
import { formatTime } from "../../lib/format";

const STATUS = { open: "Yanıt bekliyor", answered: "Yanıtlandı", resolved: "Çözüldü" };
const DOT = { open: "bg-red-500", answered: "bg-amber-500", resolved: "bg-green-500" };

export function ChatList({ chats, selected, onSelect }) {
  return (
    <ul className="card max-h-[34rem] divide-y divide-gray-200 overflow-y-auto dark:divide-gray-800">
      {chats.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item.id)}
            aria-current={item.id === selected}
            className={`w-full p-4 text-left ${item.id === selected ? "bg-indigo-50 dark:bg-indigo-950/40" : "hover:bg-gray-50 dark:hover:bg-gray-800/50"}`}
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
  );
}

export function Messages({ messages }) {
  const list = useRef(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages]);
  return (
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
  );
}
