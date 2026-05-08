"use client";

import { useState } from "react";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Form } from "../payload-types.ts";

type FormField = NonNullable<Form["fields"]>[number];

const inputClass =
  "rounded border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-black";
const labelClass = "flex flex-col gap-1 text-sm";

export function FormRenderer({ form }: { form: Form }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const formData = new FormData(e.currentTarget);
    const submissionData: { field: string; value: unknown }[] = [];
    for (const [field, value] of formData.entries()) {
      submissionData.push({ field, value });
    }

    try {
      const res = await fetch("/api/form-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: form.id, submissionData }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.errors?.[0]?.message ?? `Submission failed (${res.status})`);
      }
      if (form.confirmationType === "redirect" && form.redirect?.url) {
        window.location.href = form.redirect.url;
        return;
      }
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }

  if (status === "success") {
    if (form.confirmationMessage) {
      return (
        <div className="prose dark:prose-invert max-w-none text-sm">
          <RichText data={form.confirmationMessage} />
        </div>
      );
    }
    return <p className="text-sm">Thanks — your submission was received.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      {form.fields?.map((field, i) => (
        <FieldInput key={"id" in field ? (field.id ?? i) : i} field={field} />
      ))}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {status === "submitting" ? "Submitting…" : (form.submitButtonLabel ?? "Submit")}
      </button>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}

function FieldInput({ field }: { field: FormField }) {
  const labelText = (text: string | null | undefined, name: string, required?: boolean | null) =>
    `${text ?? name}${required ? " *" : ""}`;

  switch (field.blockType) {
    case "text":
    case "number":
    case "date":
      return (
        <label className={labelClass}>
          <span>{labelText(field.label, field.name, field.required)}</span>
          <input
            className={inputClass}
            type={
              field.blockType === "number" ? "number" : field.blockType === "date" ? "date" : "text"
            }
            name={field.name}
            defaultValue={field.defaultValue ?? ""}
            required={field.required ?? false}
          />
        </label>
      );

    case "email":
    case "country":
    case "state":
      return (
        <label className={labelClass}>
          <span>{labelText(field.label, field.name, field.required)}</span>
          <input
            className={inputClass}
            type={field.blockType === "email" ? "email" : "text"}
            name={field.name}
            required={field.required ?? false}
          />
        </label>
      );

    case "textarea":
      return (
        <label className={labelClass}>
          <span>{labelText(field.label, field.name, field.required)}</span>
          <textarea
            className={inputClass}
            name={field.name}
            defaultValue={field.defaultValue ?? ""}
            required={field.required ?? false}
            rows={4}
          />
        </label>
      );

    case "checkbox":
      return (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name={field.name}
            defaultChecked={field.defaultValue ?? false}
            required={field.required ?? false}
          />
          <span>{labelText(field.label, field.name, field.required)}</span>
        </label>
      );

    case "select":
      return (
        <label className={labelClass}>
          <span>{labelText(field.label, field.name, field.required)}</span>
          <select
            className={inputClass}
            name={field.name}
            defaultValue={field.defaultValue ?? ""}
            required={field.required ?? false}
          >
            <option value="">{field.placeholder ?? "Select…"}</option>
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      );

    case "message":
      return <div className="text-sm text-black/70 dark:text-white/70">[message block]</div>;

    default:
      return (
        <div className="text-sm text-black/50 dark:text-white/50">
          [unsupported field: {(field as { blockType: string }).blockType}]
        </div>
      );
  }
}
