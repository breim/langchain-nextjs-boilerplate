export interface MCPTool {
  name: string
  description: string
  inputSchema: {
    type: string
    properties: Record<string, unknown>
    required?: string[]
  }
}

export interface MCPResponse {
  content: Array<{
    type: 'text' | 'structured'
    text: string
    data?: {
      type: 'pokemon' | 'pokemon_basic'
      payload: PokemonStructuredData | PokemonBasicStructuredData
    }
  }>
}

export interface PokemonStructuredData {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number
  types: string[]
  description: string
  abilities: Array<{
    name: string
    is_hidden: boolean
  }>
  stats: Array<{
    name: string
    base_stat: number
  }>
  sprites: {
    front_default: string | null
    front_shiny: string | null
  }
  species_info: {
    color: string
    habitat: string
    generation: string
  }
}

export interface PokemonBasicStructuredData {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number
  types: string[]
  sprite: string | null
}

const DEFAULT_BASE_URL = 'http://localhost:3001'

let baseUrl = DEFAULT_BASE_URL

export const setBaseUrl = (url: string): void => {
  baseUrl = url
}

export const getBaseUrl = (): string => {
  return baseUrl
}

export const getTools = async (): Promise<MCPTool[]> => {
  try {
    const response = await fetch(`${baseUrl}/tools`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching MCP tools:', error)
    return []
  }
}

export const callTool = async (
  name: string,
  arguments_: Record<string, unknown>
): Promise<MCPResponse> => {
  try {
    const response = await fetch(`${baseUrl}/tools/call`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        arguments: arguments_
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error calling MCP tool:', error)
    throw error
  }
}

// Compatibilidade com o padrão anterior
export const mcpService = {
  getTools,
  callTool,
  setBaseUrl,
  getBaseUrl
}
