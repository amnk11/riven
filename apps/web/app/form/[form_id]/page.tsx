import type { Metadata } from "next";
import { Suspense, cache } from "react";
import { formService } from "@repo/trpc";
import { PublicFormClient } from "~/components/public-form/PublicFormClient";

export const dynamic = "force-dynamic";

const getFormCached = cache(async (formId: string) => {
  return await formService.getPublicFormById({ formId });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ form_id: string }>;
}): Promise<Metadata> {
  const { form_id: formId } = await params;
  try {
    const form = await getFormCached(formId);
    if (form) {
      const formTitle = form.title || "Form";
      const formDescription = form.description || "Complete this form on Riven.";
      return {
        title: formTitle,
        description: formDescription,
        openGraph: {
          title: `${formTitle} | Riven`,
          description: formDescription,
        },
        twitter: {
          card: "summary",
          title: `${formTitle} | Riven`,
          description: formDescription,
        },
        robots: {
          index: form.isPublished ?? false,
          follow: form.isPublished ?? false,
        },
      };
    }
  } catch {
    // Fallback to default metadata if form fetch fails
  }

  return {
    title: "Form",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function PublicFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ form_id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { form_id: formId } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  let initialForm: Awaited<ReturnType<typeof getFormCached>> | undefined;
  try {
    initialForm = await getFormCached(formId);
    if (!initialForm && isPreview) {
      const { auth } = await import("@repo/auth");
      const { headers } = await import("next/headers");
      const session = await auth.api.getSession({ headers: await headers() });
      if (session) initialForm = await formService.getOwnerFormById({ formId, userId: session.user.id });
    }
  } catch {
    console.error("Failed to pre-fetch form on server");
  }

  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="size-6 animate-spin rounded-full border-2 border-white/20 border-t-white" /></div>}>
      <PublicFormClient
        key={formId}
        formId={formId}
        initialForm={initialForm}
        isPreview={isPreview}
      />
    </Suspense>
  );
}
