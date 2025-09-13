import {
  PokemonStructuredData,
  PokemonBasicStructuredData
} from '@/services/mcp-service'

export interface ParsedMessage {
  text: string
  hasStructuredData: boolean
  structuredData?: {
    type: 'pokemon' | 'pokemon_basic'
    payload: PokemonStructuredData | PokemonBasicStructuredData
  }
}

export function parseMessageContent(content: string): ParsedMessage {
  const structuredDataMatch = content.match(
    /__MCP_STRUCTURED_DATA__([\s\S]*?)__MCP_STRUCTURED_DATA_END__/
  )

  if (structuredDataMatch) {
    try {
      const structuredData = JSON.parse(structuredDataMatch[1].trim())
      const textContent = content
        .replace(
          /__MCP_STRUCTURED_DATA__[\s\S]*?__MCP_STRUCTURED_DATA_END__/,
          ''
        )
        .trim()

      return {
        text: textContent,
        hasStructuredData: true,
        structuredData
      }
    } catch (error) {
      console.error('Error parsing structured data:', error)
      return {
        text: content,
        hasStructuredData: false
      }
    }
  }

  return {
    text: content,
    hasStructuredData: false
  }
}
