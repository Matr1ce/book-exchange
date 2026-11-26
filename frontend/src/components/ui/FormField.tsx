import React, { useId } from "react";

export const fieldControlClass =
  "w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-400 outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";

export const fieldLabelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  id,
  className = "",
  ...props
}) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <div>
      <label htmlFor={fieldId} className={fieldLabelClass}>
        {label}
      </label>
      <input
        id={fieldId}
        className={`${fieldControlClass} ${className}`}
        {...props}
      />
    </div>
  );
};

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  children: React.ReactNode;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  id,
  className = "",
  children,
  ...props
}) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <div>
      <label htmlFor={fieldId} className={fieldLabelClass}>
        {label}
      </label>
      <select
        id={fieldId}
        className={`${fieldControlClass} ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
};
