export default function AuthPage({ title, text, children }) {
  return (
    <div className="mx-auto max-w-md py-4">
      <div className="card p-6 sm:p-8">
        <h1 className="title text-center text-2xl md:text-3xl">{title}</h1>
        {text && <p className="muted mt-2 text-center text-sm">{text}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
