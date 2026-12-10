import { trpc } from '~/trpc/client'

export const useGetConnections = () => {
    const { data: connections, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.integration.getConnections.useQuery({})

    return {
        connections,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useDisconnect = () => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: disconnectAsync,
        mutate: disconnect,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.integration.disconnect.useMutation({
        onSuccess: async () => {
            await utils.integration.getConnections.invalidate()
            await utils.integration.getFormIntegrations.invalidate()
        }
    })

    return {
        disconnectAsync,
        disconnect,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useGetFormIntegrations = (formId: string) => {
    const { data: integrations, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.integration.getFormIntegrations.useQuery(
            { formId },
            { enabled: !!formId }
        )

    return {
        integrations,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useUpdateGoogleSheetsConfig = (formId: string) => {
    const utils = trpc.useUtils()

    const {
        mutateAsync: updateGoogleSheetsConfigAsync,
        mutate: updateGoogleSheetsConfig,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    } = trpc.integration.updateGoogleSheetsConfig.useMutation({
        onSuccess: async () => {
            await utils.integration.getFormIntegrations.invalidate({ formId })
        }
    })

    return {
        updateGoogleSheetsConfigAsync,
        updateGoogleSheetsConfig,
        error,
        isError,
        isIdle,
        isSuccess,
        status,
    }
}

export const useGetGoogleWorksheets = (connectionId: string, spreadsheetId: string, options?: { enabled?: boolean }) => {
    const { data: worksheets, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.integration.getGoogleWorksheets.useQuery(
            { connectionId, spreadsheetId },
            { enabled: options?.enabled !== undefined ? options.enabled : !!(connectionId && spreadsheetId) }
        )

    return {
        worksheets,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useGetGoogleSheetHeaders = (connectionId: string, spreadsheetId: string, sheetId: number, options?: { enabled?: boolean }) => {
    const { data: headers, error, isFetched, isFetching, isLoading, refetch, status } =
        trpc.integration.getGoogleSheetHeaders.useQuery(
            { connectionId, spreadsheetId, sheetId },
            { enabled: options?.enabled !== undefined ? options.enabled : !!(connectionId && spreadsheetId && !isNaN(sheetId)) }
        )

    return {
        headers,
        error,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}

export const useCreateGoogleSpreadsheet = () => {
    const {
        mutateAsync: createGoogleSpreadsheetAsync,
        mutate: createGoogleSpreadsheet,
        error,
        isError,
        isIdle,
        isSuccess,
        isPending,
        status,
    } = trpc.integration.createGoogleSpreadsheet.useMutation()

    return {
        createGoogleSpreadsheetAsync,
        createGoogleSpreadsheet,
        error,
        isError,
        isIdle,
        isSuccess,
        isPending,
        status,
    }
}

export const useGetDeliveryStatus = (formId: string) => {
    const { data: deliveryStatus, error, isError, isFetched, isFetching, isLoading, refetch, status } =
        trpc.integration.getDeliveryStatus.useQuery(
            { formId },
            { enabled: !!formId, refetchInterval: 5000 } // Poll every 5s for live updates
        )

    return {
        deliveryStatus,
        error,
        isError,
        isFetched,
        isFetching,
        isLoading,
        refetch,
        status,
    }
}
