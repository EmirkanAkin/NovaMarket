export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="card mx-auto flex max-w-xl flex-col items-center px-6 py-16 text-center">
      {Icon && (
        <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
          <Icon className="size-8" />
        </span>
      )}
      <h2 className="text-xl font-black text-gray-900 dark:text-white">{title}</h2>
      {text && <p className="muted mt-2 max-w-sm text-sm leading-relaxed">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
