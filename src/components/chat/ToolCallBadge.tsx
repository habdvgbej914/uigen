"use client";

import { Loader2 } from "lucide-react";

interface ToolInvocation {
  toolName: string;
  state: "input-streaming" | "input-available" | "output-available" | "output-error";
  input: Record<string, unknown>;
  output?: unknown;
}

function getLabel(toolName: string, input: Record<string, unknown>): string {
  const filename = (p: unknown) =>
    typeof p === "string" ? p.split("/").pop() || p : "";

  if (toolName === "str_replace_editor") {
    const { command, path } = input as { command: string; path: string };
    const name = filename(path);
    switch (command) {
      case "create":    return `Creating ${name}`;
      case "str_replace":
      case "insert":    return `Editing ${name}`;
      case "view":      return `Reading ${name}`;
      case "undo_edit": return `Undoing edit to ${name}`;
    }
  }

  if (toolName === "file_manager") {
    const { command, path, new_path } = input as {
      command: string;
      path: string;
      new_path?: string;
    };
    const name = filename(path);
    if (command === "rename") return `Renaming ${name} → ${filename(new_path)}`;
    if (command === "delete") return `Deleting ${name}`;
  }

  return toolName;
}

interface ToolCallBadgeProps {
  tool: ToolInvocation;
}

export function ToolCallBadge({ tool }: ToolCallBadgeProps) {
  const label = getLabel(tool.toolName, tool.input ?? {});
  const done = tool.state === "output-available" && tool.output;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {done ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
