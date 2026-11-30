"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type" | "id"> & {
  id: string;
  showLabel?: string;
  showLabelClassName?: string;
};

export function PasswordInput({
  id,
  showLabel = "Show password",
  showLabelClassName,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <Input
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...props}
        id={id}
        type={visible ? "text" : "password"}
      />
      <label
        className={cn(
          "flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm text-slate-600",
          showLabelClassName,
        )}
      >
        <input
          id={`show-${id}`}
          type="checkbox"
          checked={visible}
          onChange={(event) => setVisible(event.currentTarget.checked)}
          aria-controls={id}
          className="size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2"
        />
        {showLabel}
      </label>
    </div>
  );
}
