import { useId } from "react";

type Props<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};
export default function SelectField<T extends string>({ label, options, value, onChange, disabled }: Props<T>) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="select-wrap">
        <select id={id} value={value} disabled={disabled} onChange={(event) => {
          const selected = options.find(option => option === event.target.value);
          if (selected !== undefined) onChange(selected);
        }}>
          {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
    </div>
  );
}
