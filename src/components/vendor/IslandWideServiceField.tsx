"use client";

export function IslandWideServiceField({
  checked,
  onChange,
  label = "I serve customers island-wide",
  hint = "Keep your actual business location above. Select this if you serve customers across Sri Lanka.",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-3 rounded-lg border border-[#e0e8df] bg-[#f5f8f4] p-3 text-sm">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-[#355746]"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className="block font-semibold text-[#294737]">{label}</span>
        <span className="mt-1 block text-slate-600">{hint}</span>
      </span>
    </label>
  );
}
