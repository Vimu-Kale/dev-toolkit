"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button, type ButtonProps } from "@/src/components/ui/button";
import { copyToClipboard } from "@/src/lib/utils";
import { toast } from "@/src/components/ui/toast";
import { cn } from "@/src/lib/utils";

interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "value"> {
  value: string;
  label?: string;
}

export function CopyButton({ value, label, className, variant = "ghost", size = "icon-sm", ...rest }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const onCopy = async () => {
    if (!value) return;
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1400);
    } else {
      toast.error("Couldn't copy");
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={label ? size === "icon-sm" ? "sm" : size : size}
      onClick={onCopy}
      disabled={!value}
      className={cn(className)}
      title="Copy"
      {...rest}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
      {label ? <span>{copied ? "Copied" : label}</span> : null}
    </Button>
  );
}
