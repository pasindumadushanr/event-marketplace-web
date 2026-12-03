"use client";

export function OpenAroundTheClockField({ checked, onChange }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e0e8df] bg-[#f5f8f4] p-3 text-sm">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-[#355746]"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span>
        <span className="block font-semibold text-[#294737]">Open 24 hours, 7 days a week</span>
        <span className="mt-1 block text-slate-600">Your weekly schedule stays saved if you turn this off later.</span>
      </span>
    </label>
  );
}
