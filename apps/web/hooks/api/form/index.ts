import { trpc } from "~/trpc/client";
import type { RouterOutputs } from "@repo/trpc/client";

export type FormListItem = RouterOutputs["form"]["listForms"][number];
export type UserSubmissionItem = RouterOutputs["form"]["getAllUserSubmissions"]["submissions"][number];

export const useCreateForm = () => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: createFormAsync,
        mutate: createForm,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status
    } = trpc.form.createForm.useMutation({
        onSuccess: async () => {
            await utils.form.invalidate()
        }
    })

    return {
        createFormAsync,
        createForm,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status
    }
}

export const useListForms = () => {
    const { data: forms, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.form.listForms.useQuery()

    return {
        forms: forms as FormListItem[] | undefined,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status
    }
}

export const useGetFields = (formId: string, options?: { enabled?: boolean }) => {
    const { data: fields, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.form.getFields.useQuery(
            { formId },
            { enabled: options?.enabled !== undefined ? options.enabled : !!formId }
        )

    return {
        fields,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status
    }
}

export const useCreateField = (formId: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: createFieldAsync,
        mutate: createField,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.createField.useMutation({
        onSuccess: async () => {
            await utils.form.getFields.invalidate({ formId })
        }
    })

    return {
        createFieldAsync,
        createField,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useUpdateField = (formId: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: updateFieldAsync,
        mutate: updateField,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.updateField.useMutation({
        onSuccess: async () => {
            await utils.form.getFields.invalidate({ formId })
        }
    })

    return {
        updateFieldAsync,
        updateField,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useReorderFields = (formId: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: reorderFieldsAsync,
        mutate: reorderFields,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.reorderFields.useMutation({
        onSuccess: async () => {
            await utils.form.getFields.invalidate({ formId })
        }
    })

    return {
        reorderFieldsAsync,
        reorderFields,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useDeleteField = (formId: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: deleteFieldAsync,
        mutate: deleteField,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.deleteField.useMutation({
        onSuccess: async () => {
            await utils.form.getFields.invalidate({ formId })
        }
    })

    return {
        deleteFieldAsync,
        deleteField,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useGetForm = (formId: string, enabled = true) => {
    const { data: form, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.form.getForm.useQuery({ formId }, { enabled: enabled && !!formId })

    return {
        form,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useGetOwnerForm = (formId: string) => {
    const { data: form, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.form.getOwnerForm.useQuery({ formId }, { enabled: !!formId })

    return {
        form,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useGetFormSubmissions = (formId: string, options?: { enabled?: boolean, limit?: number }) => {
    const query = trpc.form.getFormSubmissions.useInfiniteQuery({formId,limit:options?.limit ?? 50}, {
        enabled:options?.enabled ?? !!formId,getNextPageParam: page => page.nextCursor ?? undefined,
    });
    return {...query, submissions:query.data?.pages.flatMap(page=>page.submissions),fields:query.data?.pages[0]?.fields};
}

export const useSubmitForm = () => {
    const {
        mutateAsync: submitFormAsync,
        mutate: submitForm,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.submitForm.useMutation()

    return {
        submitFormAsync,
        submitForm,
        error,
        failureCount,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useTogglePublish = (formId?: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: togglePublishAsync,
        mutate: togglePublish,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.togglePublish.useMutation({
        onSuccess: async () => {
            await utils.form.listForms.invalidate()
            if (formId) {
                await utils.form.getForm.invalidate({ formId })
                await utils.form.getOwnerForm.invalidate({ formId })
            }
        }
    })

    return {
        togglePublishAsync,
        togglePublish,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useDeleteForm = () => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: deleteFormAsync,
        mutate: deleteForm,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.deleteForm.useMutation({
        onSuccess: async () => {
            await utils.form.listForms.invalidate()
        }
    })

    return {
        deleteFormAsync,
        deleteForm,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useGetAllUserSubmissions = (formId?: string) => {
    const query = trpc.form.getAllUserSubmissions.useInfiniteQuery({formId}, {getNextPageParam:page=>page.nextCursor ?? undefined});
    return {...query,submissions:query.data?.pages.flatMap(page=>page.submissions)};
}

export const useGetSubmissionById = (submissionId: string) => {
    const { data: submission, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.form.getSubmissionById.useQuery({ submissionId }, { enabled: !!submissionId })

    return {
        submission,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useUpdateForm = (formId?: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: updateFormAsync,
        mutate: updateForm,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.form.updateForm.useMutation({
        onSuccess: async () => {
            await utils.form.listForms.invalidate()
            if (formId) {
                await utils.form.getForm.invalidate({ formId })
                await utils.form.getOwnerForm.invalidate({ formId })
            }
        }
    })

    return {
        updateFormAsync,
        updateForm,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}



