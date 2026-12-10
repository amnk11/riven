import { OAuth2Client } from 'google-auth-library'

// Constants
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets'
const REQUEST_TIMEOUT_MS = 15_000

// Internal response types (not Zod, just interfaces for parsing)
interface SheetProperties {
  sheetId: number
  title: string
  index: number
}

interface Sheet {
  properties: SheetProperties
}

interface SpreadsheetResponse {
  spreadsheetId: string
  properties: { title: string }
  sheets: Sheet[]
}

interface ValueRange {
  range: string
  majorDimension: string
  values: string[][]
}

export type TokenRefreshCallback = (tokens: {
  accessToken: string
  expiresAt: number
  refreshToken?: string
}) => Promise<void> | void

export class GoogleSheetsClient {
  private oauth2Client: OAuth2Client
  private accessToken: string
  private refreshToken: string
  private expiresAt?: number
  private onTokenRefreshed?: TokenRefreshCallback

  constructor(
    accessToken: string,
    refreshToken: string,
    expiresAt?: number,
    onTokenRefreshed?: TokenRefreshCallback,
  ) {
    this.accessToken = accessToken
    this.refreshToken = refreshToken
    this.expiresAt = expiresAt
    this.onTokenRefreshed = onTokenRefreshed

    this.oauth2Client = new OAuth2Client(
      process.env.GOOGLE_INTEGRATION_CLIENT_ID,
      process.env.GOOGLE_INTEGRATION_CLIENT_SECRET,
    )
    this.oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
      expiry_date: expiresAt,
    })
  }
  
  // Helper to get a valid access token (refreshes if needed)
  async getAccessToken(): Promise<string> {
    const isExpiring = !this.accessToken || (this.expiresAt ? Date.now() >= this.expiresAt - 60_000 : false)
    if (isExpiring && this.refreshToken) {
      try {
        const refreshResponse = await this.oauth2Client.refreshAccessToken()
        const creds = refreshResponse.credentials
        if (creds.access_token) {
          this.accessToken = creds.access_token
          this.expiresAt = creds.expiry_date ?? Date.now() + 3600 * 1000
          if (creds.refresh_token) {
            this.refreshToken = creds.refresh_token
          }
          this.oauth2Client.setCredentials({
            access_token: this.accessToken,
            refresh_token: this.refreshToken,
            expiry_date: this.expiresAt,
          })
          if (this.onTokenRefreshed) {
            await this.onTokenRefreshed({
              accessToken: this.accessToken,
              expiresAt: this.expiresAt,
              refreshToken: creds.refresh_token ?? undefined,
            })
          }
          return this.accessToken
        }
      } catch (err) {
        console.error('Google access token refresh failed')
      }
    }

    const tokenResponse = await this.oauth2Client.getAccessToken()
    if (!tokenResponse.token) {
      throw new Error('Failed to obtain access token')
    }
    return tokenResponse.token
  }

  // Helper for fetch with timeout and auth
  private async authFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const token = await this.getAccessToken()
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })
      return response
    } finally {
      clearTimeout(timeoutId)
    }
  }

  /** Create a new spreadsheet with the given title and headers in the first row */
  async createSpreadsheet(title: string, headers: string[]): Promise<{ spreadsheetId: string, sheetId: number }> {
    const response = await this.authFetch(SHEETS_API_BASE, {
      method: 'POST',
      body: JSON.stringify({
        properties: {
          title,
        },
        sheets: [
          {
            properties: {
              title: 'Form Responses',
              gridProperties: {
                frozenRowCount: 1, // Freeze the top header row
              },
              tabColorStyle: {
                rgbColor: { red: 0.05, green: 0.65, blue: 0.35 } // Green tab color
              }
            },
            data: [
              {
                startRow: 0,
                startColumn: 0,
                rowData: [
                  {
                    values: headers.map(header => ({
                      userEnteredValue: { stringValue: header },
                      userEnteredFormat: {
                        backgroundColorStyle: {
                          rgbColor: { red: 0.90, green: 0.95, blue: 0.91 } // Light green background
                        },
                        textFormat: {
                          bold: true,
                          foregroundColorStyle: {
                            rgbColor: { red: 0.07, green: 0.45, blue: 0.20 } // Dark green text
                          }
                        },
                        horizontalAlignment: "CENTER",
                        verticalAlignment: "MIDDLE",
                        borders: {
                          bottom: {
                            style: "SOLID_MEDIUM",
                            colorStyle: { rgbColor: { red: 0.07, green: 0.45, blue: 0.20 } }
                          }
                        }
                      }
                    })),
                  },
                ],
              },
            ],
          },
        ],
      }),
    })

    if (!response.ok) throw await this.createApiError(response)
    const data = await response.json() as SpreadsheetResponse
    const spreadsheetId = data.spreadsheetId

    // Try to auto-resize columns and apply banding (alternating colors) in a separate request
    try {
      const sheetId = data.sheets?.[0]?.properties?.sheetId || 0
      await this.authFetch(`${SHEETS_API_BASE}/${spreadsheetId}:batchUpdate`, {
        method: 'POST',
        body: JSON.stringify({
          requests: [
            {
              autoResizeDimensions: {
                dimensions: {
                  sheetId,
                  dimension: "COLUMNS",
                  startIndex: 0,
                  endIndex: headers.length
                }
              }
            },
            {
              addBanding: {
                bandedRange: {
                  range: {
                    sheetId,
                    startRowIndex: 1, // Start after header
                    startColumnIndex: 0,
                    endColumnIndex: headers.length
                  },
                  rowProperties: {
                    firstBandColorStyle: { rgbColor: { red: 1.0, green: 1.0, blue: 1.0 } },
                    secondBandColorStyle: { rgbColor: { red: 0.97, green: 0.97, blue: 0.97 } }
                  }
                }
              }
            }
          ]
        })
      })
    } catch {
      console.error("Failed to apply advanced formatting to sheet")
    }

    return { spreadsheetId, sheetId: data.sheets?.[0]?.properties?.sheetId ?? 0 }
  }

  /** Get worksheets in a spreadsheet */
  async getWorksheets(spreadsheetId: string): Promise<Array<{ sheetId: number; title: string }>> {
    const url = `${SHEETS_API_BASE}/${spreadsheetId}?fields=sheets.properties(sheetId,title,index)`
    const response = await this.authFetch(url)
    if (!response.ok) throw await this.createApiError(response)
    const data = await response.json() as SpreadsheetResponse
    return (data.sheets ?? []).map(s => ({
      sheetId: s.properties.sheetId,
      title: s.properties.title,
    }))
  }



  /** Get headers (first row) of a specific worksheet by ID */
  async getHeaders(spreadsheetId: string, sheetId: number): Promise<string[]> {
    // 1. Resolve sheetId to sheetName
    const worksheets = await this.getWorksheets(spreadsheetId)
    const sheet = worksheets.find(w => w.sheetId === sheetId)
    if (!sheet) throw new Error(`Worksheet with ID ${sheetId} not found`)
    
    // 2. Fetch first row
    const range = encodeURIComponent(`'${sheet.title}'!1:1`)
    const url = `${SHEETS_API_BASE}/${spreadsheetId}/values/${range}`
    const response = await this.authFetch(url)
    if (!response.ok) throw await this.createApiError(response)
    const data = await response.json() as ValueRange
    return data.values?.[0] ?? []
  }

  async hasSubmission(spreadsheetId: string, sheetId: number, submissionId: string): Promise<boolean> {
    const sheet = (await this.getWorksheets(spreadsheetId)).find(s => s.sheetId === sheetId);
    if (!sheet) throw new Error("Worksheet unavailable");
    const range = encodeURIComponent("'" + sheet.title.replace(/'/g, "''") + "'!A:A");
    const response = await this.authFetch(SHEETS_API_BASE + "/" + spreadsheetId + "/values/" + range);
    if (!response.ok) throw await this.createApiError(response);
    const data: ValueRange = await response.json();
    return data.values?.some(row => row[0] === submissionId) ?? false;
  }

  /** Append a row to a worksheet using sheetId (immune to tab renames) */
  async appendRow(spreadsheetId: string, sheetId: number, values: string[]): Promise<void> {
    const url = `${SHEETS_API_BASE}/${spreadsheetId}:batchUpdate`
    const response = await this.authFetch(url, {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            appendCells: {
              sheetId,
              rows: [
                {
                  values: values.map(val => {
                    const strVal = Array.isArray(val) ? val.join(", ") : String(val ?? "");
                    return { userEnteredValue: { stringValue: strVal } };
                  })
                }
              ],
              fields: "userEnteredValue"
            }
          }
        ]
      }),
    })
    if (!response.ok) throw await this.createApiError(response)
  }

  /** Append multiple rows at once for batching */
  async appendRowsBatch(spreadsheetId: string, sheetId: number, rows: string[][]): Promise<void> {
    const url = `${SHEETS_API_BASE}/${spreadsheetId}:batchUpdate`
    const response = await this.authFetch(url, {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            appendCells: {
              sheetId,
              rows: rows.map(row => ({
                values: row.map(val => {
                  const strVal = Array.isArray(val) ? val.join(", ") : String(val ?? "");
                  return { userEnteredValue: { stringValue: strVal } };
                })
              })),
              fields: "userEnteredValue"
            }
          }
        ]
      }),
    })
    if (!response.ok) throw await this.createApiError(response)
  }

  /** Get refreshed credentials (new access token + expiry) */
  async getRefreshedCredentials(): Promise<{ accessToken: string; expiresAt: number } | null> {
    try {
      const { credentials } = await this.oauth2Client.refreshAccessToken()
      if (!credentials.access_token) return null
      return {
        accessToken: credentials.access_token,
        expiresAt: credentials.expiry_date ?? Date.now() + 3600 * 1000,
      }
    } catch {
      return null
    }
  }
  
  private async createApiError(response: Response): Promise<GoogleApiError> {
    let body: string
    try { body = await response.text() } catch { body = 'Unable to read response body' }
    return new GoogleApiError(response.status, body)
  }
}

export class GoogleApiError extends Error {
  constructor(public readonly statusCode: number, public readonly responseBody: string) {
    super(`Google API error ${statusCode}`)
    this.name = 'GoogleApiError'
  }
}
