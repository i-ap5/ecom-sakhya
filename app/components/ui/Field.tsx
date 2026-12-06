"use client";
import { useId, type InputHTMLAttributes } from "react";

// A text input with a visible label. Placeholder-only fields lose their label as
// soon as someone types, and screen readers and autofill both rely on real labels.
export default function Field({
  label,
  hint,
  error,
  className = "",
  required,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string | null;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm text-gray-700 mb-1.5">
        {label}
        {!required && <span className="text-gray-500"> (optional)</span>}
      </label>
      <input
        {...props}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full min-h-11 rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-gray-400 focus:border-ink focus:ring-1 focus:ring-ink ${
          error ? "border-sale" : "border-gray-400"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="text-xs text-sale mt-1.5">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-gray-500 mt-1.5">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
