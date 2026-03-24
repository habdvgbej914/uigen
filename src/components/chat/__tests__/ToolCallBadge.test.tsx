import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

const make = (
  toolName: string,
  input: Record<string, unknown>,
  state: "input-available" | "output-available" = "input-available",
  output?: unknown
) => ({ toolName, input, state, output } as const);

// str_replace_editor labels
test("shows 'Creating' for str_replace_editor create", () => {
  render(<ToolCallBadge tool={make("str_replace_editor", { command: "create", path: "/App.jsx" })} />);
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("shows 'Editing' for str_replace_editor str_replace", () => {
  render(<ToolCallBadge tool={make("str_replace_editor", { command: "str_replace", path: "/components/Card.tsx" })} />);
  expect(screen.getByText("Editing Card.tsx")).toBeDefined();
});

test("shows 'Editing' for str_replace_editor insert", () => {
  render(<ToolCallBadge tool={make("str_replace_editor", { command: "insert", path: "/App.jsx" })} />);
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Reading' for str_replace_editor view", () => {
  render(<ToolCallBadge tool={make("str_replace_editor", { command: "view", path: "/App.jsx" })} />);
  expect(screen.getByText("Reading App.jsx")).toBeDefined();
});

test("shows 'Undoing edit' for str_replace_editor undo_edit", () => {
  render(<ToolCallBadge tool={make("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })} />);
  expect(screen.getByText("Undoing edit to App.jsx")).toBeDefined();
});

// file_manager labels
test("shows 'Renaming' for file_manager rename", () => {
  render(<ToolCallBadge tool={make("file_manager", { command: "rename", path: "/Old.jsx", new_path: "/New.jsx" })} />);
  expect(screen.getByText("Renaming Old.jsx → New.jsx")).toBeDefined();
});

test("shows 'Deleting' for file_manager delete", () => {
  render(<ToolCallBadge tool={make("file_manager", { command: "delete", path: "/App.jsx" })} />);
  expect(screen.getByText("Deleting App.jsx")).toBeDefined();
});

// Fallback for unknown tools
test("falls back to toolName for unknown tools", () => {
  render(<ToolCallBadge tool={make("unknown_tool", {})} />);
  expect(screen.getByText("unknown_tool")).toBeDefined();
});

// Loading vs done state
test("shows spinner when not done", () => {
  const { container } = render(
    <ToolCallBadge tool={make("str_replace_editor", { command: "create", path: "/App.jsx" }, "input-available")} />
  );
  expect(container.querySelector(".animate-spin")).toBeTruthy();
  expect(container.querySelector(".bg-emerald-500")).toBeFalsy();
});

test("shows green dot when result is present", () => {
  const { container } = render(
    <ToolCallBadge tool={make("str_replace_editor", { command: "create", path: "/App.jsx" }, "output-available", "ok")} />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeTruthy();
  expect(container.querySelector(".animate-spin")).toBeFalsy();
});
