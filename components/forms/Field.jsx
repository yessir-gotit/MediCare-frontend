import { cn } from "@/lib/utils";

export const CONTROL =
  "w-full rounded-lg border border-input bg-card px-3.5 py-3 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60";

export function Label({ htmlFor, label, hint }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function TextField({ id, label, hint, error, className, ...props }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} label={label} hint={hint} />
      <input
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(CONTROL, error && "border-destructive focus:border-destructive focus:ring-destructive/20")}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function SelectField({ id, label, hint, error, className, children, ...props }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} label={label} hint={hint} />
      <select
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(CONTROL, "appearance-none pr-8", error && "border-destructive")}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormAlert({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
      {children}
    </p>
  );
}

export function SubmitButton({ pending, children, className }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-strong hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70",
        className
      )}
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}
