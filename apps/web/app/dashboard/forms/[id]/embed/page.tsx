import { use } from "react";
import { EmbedPageClient } from "~/components/embed/EmbedPageClient";

export default function EmbedFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  return <EmbedPageClient formId={resolvedParams.id} />;
}
