'use client'

import {
  MCPResponse,
  PokemonStructuredData,
  PokemonBasicStructuredData
} from '@/services/mcp-service'
import { PokemonCard } from './pokemon-card'

interface StructuredMessageRendererProps {
  response: MCPResponse
}

export function StructuredMessageRenderer({
  response
}: StructuredMessageRendererProps) {
  return (
    <div className="space-y-4">
      {response.content.map((content, index) => (
        <div key={index} className="space-y-4">
          {content.type === 'structured' && content.data ? (
            <div className="space-y-4">
              {(content.data.type === 'pokemon' ||
                content.data.type === 'pokemon_basic') && (
                <PokemonCard
                  pokemon={
                    content.data.payload as
                      | PokemonStructuredData
                      | PokemonBasicStructuredData
                  }
                  type={content.data.type === 'pokemon' ? 'full' : 'basic'}
                />
              )}

              <details className="rounded-lg border p-4">
                <summary className="cursor-pointer text-sm font-medium text-gray-600 hover:text-gray-800">
                  Ver detalhes técnicos
                </summary>
                <div className="mt-2 text-sm">
                  <pre className="overflow-x-auto rounded bg-gray-50 p-2 text-xs whitespace-pre-wrap">
                    {content.text}
                  </pre>
                </div>
              </details>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap">{content.text}</pre>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
