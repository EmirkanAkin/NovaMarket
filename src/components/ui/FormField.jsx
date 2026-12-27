import { useId } from "react";

export default function FormField({ label, error, hint, className = "", as: Control = "input", children, ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <Control
        id={id}
        className={`field ${error ? "border-red-500 dark:border-red-500" : ""}`}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        {...props}
      >
        {children}
      </Control>
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-xs ${error ? "text-red-600 dark:text-red-400" : "muted"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
