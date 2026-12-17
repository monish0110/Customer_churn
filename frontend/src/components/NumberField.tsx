import { useId } from "react";
interface Props {
  label: string;
  value: number | "";
  onChange: (value: number | "") => void;
  step?: number;
  prefix?: string;
}
export default function NumberField({ label, value, onChange, step = 1, prefix }: Props) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={prefix ? "number-wrap has-prefix" : "number-wrap"}>
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input id={id} type="number" min={0} step={step} required value={value}
          placeholder="0" onChange={event => {
            const number = event.currentTarget.valueAsNumber;
            onChange(Number.isFinite(number) ? number : "");
          }}/>
      </div>
    </div>
  );
}
