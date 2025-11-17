import * as React from "react";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  containerClassName?: string;
  labelClassName?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, containerClassName = '', labelClassName = '', ...props }, ref) => {
    return (
      <label className={`flex items-center gap-2 cursor-pointer select-none ${containerClassName}`}>
        <input
          ref={ref}
          type="checkbox"
          className="h-4 w-4 rounded border border-input bg-background text-primary shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition"
          {...props}
        />
        {label && (
          <span className={`text-sm text-foreground ${labelClassName}`}>{label}</span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
