export const inputClass =
  "w-full rounded-2xl border-2 border-line bg-board px-4 py-3 outline-none transition-colors focus:border-ink aria-[invalid=true]:border-accent-deep";

/** Label + control + error message, wired together for screen readers. */
export function FormField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {hint && <span className="ml-2 font-normal text-muted">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-semibold text-accent-deep">
          {error}
        </p>
      )}
    </div>
  );
}

/** Form-level onChange: drops a field's error as soon as the user edits it. */
export function clearOnEdit(setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name;
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const rest = { ...prev };
      delete rest[name];
      return rest;
    });
  };
}
