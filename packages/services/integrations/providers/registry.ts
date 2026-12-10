import type { IntegrationProvider, IntegrationProviderType } from '../types'
import { GoogleSheetsProvider } from './google-sheets'

const providers = new Map<string, IntegrationProvider>()

// Register all providers
providers.set('google_sheets', new GoogleSheetsProvider())

export function getProvider(providerId: IntegrationProviderType): IntegrationProvider {
  const provider = providers.get(providerId)
  if (!provider) {
    throw new Error(`Unknown integration provider: ${providerId}`)
  }
  return provider
}

export function getRegisteredProviderIds(): IntegrationProviderType[] {
  return Array.from(providers.keys()) as IntegrationProviderType[]
}
