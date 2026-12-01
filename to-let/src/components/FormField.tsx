export const inputClass =
  "w-full rounded-2xl border border-[#E6E1D8] bg-white px-4 py-3 text-xs sm:text-sm text-[#191C19] placeholder:text-[#889088] outline-none transition-all duration-200 focus:border-[#191C19] focus:ring-1 focus:ring-[#191C19] aria-[invalid=true]:border-[#C2361C] shadow-2xs";

/** Architectural label + control + error message, wired together for screen readers. */
export function FormField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#191C19]">
        {label}
        {hint && <span className="ml-2 font-normal normal-case text-[#889088]">({hint})</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-[#C2361C]">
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
