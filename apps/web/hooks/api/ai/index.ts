import { useEffect } from "react";
import { trpc } from "~/trpc/client";

export const useGenerateForm = () => {
  const {
    mutateAsync: generateFormAsync,
    mutate: generateForm,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  } = trpc.ai.generateForm.useMutation();

  return {
    generateFormAsync,
    generateForm,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  };
};

export const useCreateFormFromAI = () => {
  const utils = trpc.useUtils();

  const {
    mutateAsync: createFormFromAIAsync,
    mutate: createFormFromAI,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  } = trpc.ai.createFormFromAI.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    createFormFromAIAsync,
    createFormFromAI,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  };
};

export const useEditForm = () => {
  const {
    mutateAsync: editFormAsync,
    mutate: editForm,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  } = trpc.ai.editForm.useMutation();

  return {
    editFormAsync,
    editForm,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  };
};

export const useApplyEdit = () => {
  const utils = trpc.useUtils();

  const {
    mutateAsync: applyEditAsync,
    mutate: applyEdit,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  } = trpc.ai.applyEdit.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    applyEditAsync,
    applyEdit,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  };
};

export const useUndoEdit = () => {
  const utils = trpc.useUtils();

  const {
    mutateAsync: undoEditAsync,
    mutate: undoEdit,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  } = trpc.ai.undoEdit.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    undoEditAsync,
    undoEdit,
    data,
    error,
    isPending,
    isError,
    isSuccess,
    reset,
  };
};

export const useUserQuota = () => {
  const { data, isLoading, error, refetch } = trpc.ai.getUserQuota.useQuery();

  return {
    quota: data,
    isLoading,
    error,
    refetch,
  };
};

export const useGetSubmissionInsight = (submissionId?: string, options?: { enabled?: boolean }) => {
  return trpc.ai.getSubmissionInsight.useQuery(
    { submissionId: submissionId! },
    { enabled: Boolean(submissionId) && (options?.enabled ?? true) }
  );
};

export const useAnalyzeSubmission = () => {
  const utils = trpc.useUtils();
  return trpc.ai.analyzeSubmission.useMutation({
    onSuccess: async (data, variables) => {
      await utils.ai.getSubmissionInsight.invalidate({ submissionId: variables.submissionId });
      await utils.form.getFormSubmissions.invalidate();
      await utils.form.getAllUserSubmissions.invalidate();
    },
  });
};

function useSubmissionJob(formId: string, kind: "batch" | "digest", enabled = true) {
  const utils = trpc.useUtils();
  const status = trpc.ai.submissionJob.useQuery({formId,kind}, {
    enabled,
    retry: false,
    refetchOnMount: "always",
    refetchInterval: query => ["pending","running"].includes(query.state.data?.status ?? "") ? 5000 : false,
  });
  const enqueue = {onSuccess: async ({jobId}: {jobId:string}) => {
    utils.ai.submissionJob.setData({formId,kind}, {id:jobId,status:"pending",analyzed:0});
    await utils.ai.submissionJob.invalidate({formId,kind});
  }};
  const batch = trpc.ai.batchAnalyze.useMutation(enqueue);
  const digest = trpc.ai.generateFormDigest.useMutation(enqueue);
  const trigger = kind === "batch" ? batch : digest;
  const jobStatus = status.data?.status;
  useEffect(() => {
    if (jobStatus === "complete") {
      void utils.ai.getFormDigest.invalidate({formId});
      void utils.form.getFormSubmissions.invalidate({formId});
    }
  }, [jobStatus, status.data?.id, formId, utils]);
  return {...trigger, jobStatus, analyzed:status.data?.analyzed ?? 0,
    isPending: trigger.isPending || jobStatus === "pending" || jobStatus === "running"};
}

export const useBatchAnalyze = (formId: string, enabled = true) => useSubmissionJob(formId, "batch", enabled);

export const useGetFormDigest = (formId: string, options?: { enabled?: boolean }) => {
  return trpc.ai.getFormDigest.useQuery({ formId }, { ...options, retry: false });
};

export const useGenerateFormDigest = (formId: string) => useSubmissionJob(formId, "digest");

export const useChatWithSubmissions = () => {
  return trpc.ai.chatWithSubmissions.useMutation();
};
