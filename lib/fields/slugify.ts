import type { CollectionBeforeValidateHook } from "payload";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Auto-generate a slug from a source field if the slug is empty.
 * Drop into a collection's `hooks.beforeValidate` array.
 */
export function slugFromField(
  sourceField: string,
  targetField = "slug",
): CollectionBeforeValidateHook {
  return ({ data }) => {
    if (!data) return data;
    const target = data[targetField];
    const source = data[sourceField];
    if ((target === undefined || target === null || target === "") && typeof source === "string") {
      data[targetField] = slugify(source);
    }
    return data;
  };
}
