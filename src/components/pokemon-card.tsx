'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  PokemonStructuredData,
  PokemonBasicStructuredData
} from '@/services/mcp-service'
import Image from 'next/image'

interface PokemonCardProps {
  pokemon: PokemonStructuredData | PokemonBasicStructuredData
  type: 'full' | 'basic'
}

const typeColors: Record<string, string> = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400',
  grass: 'bg-green-500',
  ice: 'bg-blue-200',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-green-400',
  rock: 'bg-yellow-800',
  ghost: 'bg-purple-700',
  dragon: 'bg-indigo-700',
  dark: 'bg-gray-800',
  steel: 'bg-gray-500',
  fairy: 'bg-pink-300'
}

export function PokemonCard({ pokemon, type }: PokemonCardProps) {
  const spriteUrl =
    type === 'full'
      ? (pokemon as PokemonStructuredData).sprites.front_default
      : (pokemon as PokemonBasicStructuredData).sprite

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mb-4 flex items-center justify-center">
          {spriteUrl && (
            <div className="relative flex h-32 w-32 items-center justify-center rounded-lg bg-gray-50">
              <Image
                src={spriteUrl}
                alt={pokemon.name}
                width={128}
                height={128}
                className="object-contain"
                unoptimized
              />
            </div>
          )}
        </div>
        <CardTitle className="text-2xl capitalize">
          {pokemon.name} #{pokemon.id}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap justify-center gap-2">
          {pokemon.types.map(pokemonType => (
            <Badge
              key={pokemonType}
              className={`${typeColors[pokemonType] || 'bg-gray-400'} text-white`}
            >
              {pokemonType}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold">Height:</span> {pokemon.height / 10}
            m
          </div>
          <div>
            <span className="font-semibold">Weight:</span> {pokemon.weight / 10}
            kg
          </div>
          <div className="col-span-2">
            <span className="font-semibold">Base Experience:</span>{' '}
            {pokemon.base_experience}
          </div>
        </div>

        {type === 'full' && (
          <>
            <div className="space-y-2">
              <h4 className="font-semibold">Description:</h4>
              <p className="text-sm text-gray-600">
                {(pokemon as PokemonStructuredData).description}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Abilities:</h4>
              <div className="flex flex-wrap gap-1">
                {(pokemon as PokemonStructuredData).abilities.map(
                  (ability, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {ability.name} {ability.is_hidden && '(Hidden)'}
                    </Badge>
                  )
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Stats:</h4>
              <div className="space-y-1">
                {(pokemon as PokemonStructuredData).stats.map((stat, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="capitalize">
                      {stat.name.replace('-', ' ')}:
                    </span>
                    <span className="font-medium">{stat.base_stat}</span>
                  </div>
                ))}
              </div>
            </div>

            {(pokemon as PokemonStructuredData).sprites.front_shiny && (
              <div className="space-y-2">
                <h4 className="font-semibold">Shiny Sprite:</h4>
                <div className="flex justify-center">
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-lg bg-gray-50">
                    <Image
                      src={
                        (pokemon as PokemonStructuredData).sprites.front_shiny!
                      }
                      alt={`Shiny ${pokemon.name}`}
                      width={96}
                      height={96}
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-semibold">Species Info:</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium">Color:</span>{' '}
                  {(pokemon as PokemonStructuredData).species_info.color}
                </div>
                <div>
                  <span className="font-medium">Habitat:</span>{' '}
                  {(pokemon as PokemonStructuredData).species_info.habitat}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">Generation:</span>{' '}
                  {(pokemon as PokemonStructuredData).species_info.generation}
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
