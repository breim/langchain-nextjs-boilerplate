'use client'

import { useState } from 'react'
import { PokemonCard } from '@/components/pokemon-card'
import {
  PokemonStructuredData,
  PokemonBasicStructuredData
} from '@/services/mcp-service'
import { PokedexChat } from './pokedex-chat'

interface PokedexScreenProps {
  currentPokemon?: PokemonStructuredData | PokemonBasicStructuredData | null
  onPokemonFound?: (
    pokemonData: PokemonStructuredData | PokemonBasicStructuredData
  ) => void
}

export function PokedexScreen({
  currentPokemon,
  onPokemonFound
}: PokedexScreenProps) {
  const [isOn, setIsOn] = useState(true)
  const [showChat, setShowChat] = useState(false)

  return (
    <div className="relative mx-auto h-full w-full max-w-5xl">
      <div className="relative rounded-t-3xl border-4 border-gray-800 bg-gradient-to-b from-red-600 to-red-700 p-6 shadow-2xl">
        <div className="absolute top-4 left-4 h-16 w-16 rounded-full border-4 border-white bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg">
          <div className="absolute top-2 left-2 h-4 w-4 rounded-full bg-white opacity-70"></div>
        </div>

        <div className="absolute top-4 right-4 flex space-x-2">
          <div className="h-4 w-4 rounded-full border-2 border-gray-700 bg-red-500"></div>
          <div className="h-4 w-4 rounded-full border-2 border-gray-700 bg-yellow-400"></div>
          <div className="h-4 w-4 rounded-full border-2 border-gray-700 bg-green-500"></div>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-4">
          <div className="rounded-lg border-2 border-gray-700 bg-gray-900 p-4 shadow-inner">
            <div className="relative h-64 overflow-hidden rounded border-4 border-gray-800 bg-green-400">
              {isOn && currentPokemon ? (
                <div className="flex h-full items-center justify-center bg-gradient-to-b from-green-300 to-green-500 p-4">
                  <div className="scale-75 transform">
                    <PokemonCard pokemon={currentPokemon} type="basic" />
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center bg-black">
                  <div className="animate-pulse font-mono text-sm text-green-400">
                    {isOn ? 'Waiting for Pokemon data...' : 'POWER OFF'}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border-2 border-gray-700 bg-gray-900 p-2 shadow-inner">
            <div className="h-64 overflow-hidden rounded border-2 border-gray-600 bg-gray-800">
              {isOn ? (
                <PokedexChat onPokemonFound={onPokemonFound} />
              ) : (
                <div className="flex h-full items-center justify-center bg-black">
                  <div className="animate-pulse font-mono text-xs text-red-400">
                    CHAT OFFLINE
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-center space-x-4">
          <button
            onClick={() => setIsOn(!isOn)}
            className="transform rounded-full border-2 border-gray-600 bg-gray-800 px-4 py-2 text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-gray-700"
          >
            {isOn ? 'OFF' : 'ON'}
          </button>
          <button
            onClick={() => setShowChat(!showChat)}
            className="transform rounded-full border-2 border-blue-600 bg-blue-800 px-4 py-2 text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-blue-700"
          >
            CHAT
          </button>
        </div>
      </div>

      <div className="rounded-b-3xl border-4 border-t-0 border-gray-800 bg-gradient-to-b from-red-700 to-red-800 p-6 shadow-2xl">
        <div className="mb-4 grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }, (_, i) => (
            <button
              key={i}
              className="h-8 w-8 rounded border-2 border-blue-700 bg-blue-900 font-mono text-xs text-blue-200 transition-all duration-200 hover:bg-blue-800"
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="flex justify-center space-x-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-gray-600 bg-gray-800 shadow-inner">
            <div className="h-8 w-8 rounded-full border-2 border-gray-500 bg-gray-700"></div>
          </div>

          <div className="flex flex-col space-y-2">
            <button className="rounded border-2 border-blue-700 bg-blue-900 px-3 py-1 font-mono text-xs text-blue-200 transition-all duration-200 hover:bg-blue-800">
              SELECT
            </button>
            <button className="rounded border-2 border-blue-700 bg-blue-900 px-3 py-1 font-mono text-xs text-blue-200 transition-all duration-200 hover:bg-blue-800">
              START
            </button>
          </div>
        </div>

        <div className="mt-4 text-center">
          <div className="text-xs font-bold tracking-wider text-yellow-300">
            POKéDEX
          </div>
          <div className="mt-1 font-mono text-xs text-red-200">
            Digital Encyclopedia
          </div>
        </div>
      </div>
    </div>
  )
}
