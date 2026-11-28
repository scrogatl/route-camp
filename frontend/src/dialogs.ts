// BEGIN LICENSE HEADER
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
//
// Part of route-camp. Licensed under the Apache License, Version 2.0;
// see the LICENSE and NOTICE files in the repository root.
// Redistributions must retain this notice and the NOTICE file.
//
// Commit history (date time tz | author <email> | commit | message):
//   2026-11-05 18:02:37 -0500 | Scott Rogers <scott@scottandrewrogers.com> | dfd0e74 | Adopt the rally-route-finder look: cards, header, blue/orange palette
//   2026-11-05 17:07:59 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 88bba4f | Route from a folder, optimize review, stop editing, show and plans
//   2026-11-05 16:31:14 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 30cb6a0 | Undo bar after untag all
//   2026-11-05 14:26:38 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 487ddb8 | Replace native dialogs with in-page ones; add Clear map
// END LICENSE HEADER
// In-page replacements for alert/confirm/prompt. Native dialogs are blocked in some embedded
// browsers (confirm() silently returns false there), so the app never relies on them.

let dialog: HTMLDialogElement | null = null;

function getDialog(): HTMLDialogElement {
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "app-dialog";
    document.body.append(dialog);
  }
  return dialog;
}

// Shows a message with optional text input. Resolves with the input value (or "" without one)
// on OK, or null on Cancel / Escape.
function open(
  message: string,
  opts: { input?: string; cancel?: boolean; ok?: string; cancelLabel?: string },
): Promise<string | null> {
  const box = getDialog();
  const text = document.createElement("p");
  text.textContent = message;
  const input = document.createElement("input");
  input.value = opts.input ?? "";
  const ok = document.createElement("button");
  ok.type = "submit";
  ok.textContent = opts.ok ?? "OK";
  ok.className = "primary";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = opts.cancelLabel ?? "Cancel";
  const buttons = document.createElement("div");
  buttons.className = "dialog-buttons";
  buttons.append(...(opts.cancel ? [cancel, ok] : [ok]));
  const form = document.createElement("form");
  form.append(text, ...(opts.input !== undefined ? [input] : []), buttons);
  box.replaceChildren(form);

  return new Promise((resolve) => {
    const finish = (value: string | null) => {
      box.close();
      resolve(value);
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      finish(opts.input !== undefined ? input.value : "");
    });
    cancel.addEventListener("click", () => finish(null));
    box.addEventListener("cancel", () => resolve(null), { once: true }); // Escape key
    box.showModal();
    (opts.input !== undefined ? input : ok).focus();
  });
}

export function showMessage(message: string): Promise<void> {
  return open(message, {}).then(() => undefined);
}

export async function askConfirm(message: string, ok = "OK"): Promise<boolean> {
  return (await open(message, { cancel: true, ok })) !== null;
}

// Two-way choice such as Accept / Reject. True for the first button, false for the second or Escape.
export async function askDecision(message: string, accept: string, reject: string): Promise<boolean> {
  return (await open(message, { cancel: true, ok: accept, cancelLabel: reject })) !== null;
}

export function askText(message: string, initial = ""): Promise<string | null> {
  return open(message, { input: initial, cancel: true });
}

export interface FormField {
  name: string;
  label: string;
  value: string;
  hint?: string;
  multiline?: boolean;
  inputMode?: string; // e.g. "decimal", for a phone's number keyboard
  half?: boolean; // half the width, so two short fields share a row
  options?: { value: string; label: string }[]; // a drop-down of these instead of a text box
}

// A dialog with several labelled fields. Resolves with {name: value} on Save, or null on Cancel /
// Escape. `check` runs on Save: a message it returns is shown in the dialog, which stays open so
// nothing typed is lost.
export function askForm(
  title: string,
  fields: FormField[],
  check: (values: Record<string, string>) => string | null = () => null,
  ok = "Save",
): Promise<Record<string, string> | null> {
  const box = getDialog();
  const heading = document.createElement("h2");
  heading.textContent = title;
  const inputs = fields.map((field) => {
    const input = field.options
      ? document.createElement("select")
      : document.createElement(field.multiline ? "textarea" : "input");
    input.name = field.name;
    for (const option of field.options ?? []) {
      const element = document.createElement("option");
      element.value = option.value;
      element.textContent = option.label;
      input.append(element);
    }
    input.value = field.value;
    if (field.inputMode) input.inputMode = field.inputMode;
    if (field.multiline) (input as HTMLTextAreaElement).rows = 3;
    const label = document.createElement("label");
    label.className = field.half ? "field half" : "field";
    const caption = document.createElement("span");
    caption.textContent = field.label;
    if (field.hint) {
      const small = document.createElement("small");
      small.textContent = ` ${field.hint}`;
      caption.append(small);
    }
    label.append(caption, input);
    return { field, input, label };
  });
  const error = document.createElement("p");
  error.className = "form-error";
  error.setAttribute("role", "alert");
  error.hidden = true;
  const save = document.createElement("button");
  save.type = "submit";
  save.textContent = ok;
  save.className = "primary";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "Cancel";
  const buttons = document.createElement("div");
  buttons.className = "dialog-buttons";
  buttons.append(cancel, save);
  const form = document.createElement("form");
  form.className = "dialog-form";
  form.append(heading, ...inputs.map(({ label }) => label), error, buttons);
  box.replaceChildren(form);

  return new Promise((resolve) => {
    const finish = (value: Record<string, string> | null) => {
      box.close();
      resolve(value);
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const values = Object.fromEntries(inputs.map(({ field, input }) => [field.name, input.value]));
      const problem = check(values);
      error.textContent = problem ?? "";
      error.hidden = !problem;
      if (problem) error.scrollIntoView({ block: "nearest" });
      else finish(values);
    });
    cancel.addEventListener("click", () => finish(null));
    box.addEventListener("cancel", () => resolve(null), { once: true }); // Escape key
    box.showModal();
    inputs[0]?.input.focus();
  });
}

// Non-blocking bar at the bottom of the page, for a change that can be undone. It goes away after
// UNDO_MS, when dismissed, when its action runs, or when hideUndo() is called (the app calls that
// before every change, so an old undo can't reverse a newer one).
const UNDO_MS = 10_000;
let undoBar: HTMLElement | null = null;
let undoTimer: number | undefined;

export function hideUndo(): void {
  window.clearTimeout(undoTimer);
  undoBar?.remove();
  undoBar = null;
}

export function showUndo(message: string, action: () => void, label = "Undo"): void {
  hideUndo();
  const text = document.createElement("span");
  text.textContent = message;
  const actionButton = document.createElement("button");
  actionButton.type = "button";
  actionButton.textContent = label;
  actionButton.onclick = () => {
    hideUndo();
    action();
  };
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.textContent = "×";
  dismiss.title = "Dismiss";
  dismiss.setAttribute("aria-label", "Dismiss");
  dismiss.onclick = hideUndo;

  undoBar = document.createElement("div");
  undoBar.id = "undo-bar";
  undoBar.setAttribute("role", "status");
  undoBar.append(text, actionButton, dismiss);
  document.body.append(undoBar);
  undoTimer = window.setTimeout(hideUndo, UNDO_MS);
}
