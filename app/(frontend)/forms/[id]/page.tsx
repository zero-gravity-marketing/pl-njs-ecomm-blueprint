import { notFound } from "next/navigation";
import { getPayloadClient } from "../../../../lib/payload.ts";
import { FormRenderer } from "../../../../components/FormRenderer.tsx";

type Params = { id: string };

export default async function FormPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  let form;
  try {
    form = await payload.findByID({ collection: "forms", id, depth: 0 });
  } catch {
    notFound();
  }
  if (!form) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">{form.title}</h1>
      <FormRenderer form={form} />
    </article>
  );
}
