import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type FieldShellProps = { id: string; label: string; help?: string; error?: string; required?: boolean; children: ReactNode; className?: string };

/** Label above, control, then help or error below. Wires aria attributes for screen readers. */
export function FieldShell({ id, label, help, error, required, children, className }: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
        {required ? <span className="ml-1 text-ember-soft" aria-hidden>*</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-risk-high">
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="text-[13px] text-fg-dim">
          {help}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, help?: string, error?: string) {
  return error ? `${id}-error` : help ? `${id}-help` : undefined;
}

type InputProps = Omit<FieldShellProps, "children"> & ComponentProps<"input">;

export function TextField({ id, label, help, error, required, className, ...props }: InputProps) {
  return (
    <FieldShell id={id} label={label} help={help} error={error} required={required} className={className}>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, help, error)}
        className="neu-input h-12"
        {...props}
      />
    </FieldShell>
  );
}

type AreaProps = Omit<FieldShellProps, "children"> & ComponentProps<"textarea">;

export function TextAreaField({ id, label, help, error, required, className, rows = 5, ...props }: AreaProps) {
  return (
    <FieldShell id={id} label={label} help={help} error={error} required={required} className={className}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, help, error)}
        className="neu-input resize-y py-3 leading-relaxed"
        {...props}
      />
    </FieldShell>
  );
}

type SelectProps = Omit<FieldShellProps, "children"> & ComponentProps<"select"> & { options: { value: string; label: string }[] };

export function SelectField({ id, label, help, error, required, className, options, ...props }: SelectProps) {
  return (
    <FieldShell id={id} label={label} help={help} error={error} required={required} className={className}>
      <select
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, help, error)}
        className="neu-input h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 fill=%22none%22 stroke=%22%23B6B2C8%22 stroke-width=%222%22><path d=%22M2 4l4 4 4-4%22/></svg>')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10"
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-ink-900">
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
