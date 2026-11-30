import { PokemonModal } from "@/components/features/pokemon-modal";
import "./styles.css";

import { PokemonCard } from "@/components/modules/pokemon-card";
import { getPokemonStat } from "@/utils/get-pokemon-stat";
import { useState } from "react";
import { useEffect } from "react";
import { Header } from "@/components/header";

import { useMemo } from "react";
import { useCallback } from "react";
import { usePokemonList } from "@/queries/use-pokemon-list";

const pokemonKey = "pokemonSelecionado"

export function PokemonList() {
  const pokemonList = usePokemonList();

  const [selectedTypeFilter, setSelectedFilter] = useState('accent');
  const [busca, setBusca] = useState("");
  const [selectedPokemon, setSelectedPokemon] = useState(() => {
    const pokemonStorage = localStorage.getItem(pokemonKey);
    if (pokemonStorage) {
      return JSON.parse(pokemonStorage);
    }

    return null;
  });

  const pokemonListFiltered = useMemo(() => {
    const pokemonsTodos = busca.trim().toLowerCase();
    const lista = pokemonList ?? [];
    if (pokemonsTodos === "" && selectedTypeFilter === 'accent'

    ) return lista
    
    return (pokemonList ?? []).filter((p) => {
      const combinaTipagem = selectedTypeFilter === 'accent'
        || p.types.some((t) => t.type.name === selectedTypeFilter);
      const combinaBusca = pokemonsTodos === ""
        || p.name.includes(pokemonsTodos) || String(p.id) === pokemonsTodos

      return combinaTipagem && combinaBusca;

    });

  }, [pokemonList, selectedTypeFilter, busca])

  const handleTypeFilter = useCallback((type) => {
    setSelectedFilter(type);
  }, []);

  useEffect(() => {
    localStorage.setItem(pokemonKey, JSON.stringify(selectedPokemon));
  }, [selectedPokemon]);

  return (
    <div className="pokemon-list-root">
      <Header selectedType={selectedTypeFilter} onTypeChange={handleTypeFilter} />

      <main className="pokemon-list-main">
       
   <div className="pokemon-search-wrapper">
  <svg
    className="pokemon-search-icon"
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>

  <input
    type="text"
    value={busca}
    onChange={(e) => setBusca(e.target.value)}
    placeholder="Buscar por nome ou número..."
    className="pokemon-search"
  />
</div>

        {pokemonListFiltered.length === 0 && <p>Nenhum Pokémon encontrado.</p>}

        <div className="pokemon-list-grid">
          {pokemonListFiltered?.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              id={pokemon.id}
              name={pokemon.name}
              sprite={pokemon.sprites.front_default}
              types={pokemon.types.map((t) => t.type.name)}
              hp={getPokemonStat(pokemon, "hp")}
              atk={getPokemonStat(pokemon, "attack")}
              def={getPokemonStat(pokemon, "defense")}
              onClick={() => setSelectedPokemon(pokemon)}
            />
          ))}
        </div>
      </main>

      {
        selectedPokemon && (
          <PokemonModal
            pokemon={selectedPokemon}
            onClose={() => {
              setSelectedPokemon(null);
            }}
          />
        )
      }
    </div >
  );
}