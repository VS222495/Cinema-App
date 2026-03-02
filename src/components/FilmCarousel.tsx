"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { FilmsResponse } from "@/types/film";

interface Props {
  onSelectFilm: (filmId: number) => void;
}

export default function FilmCarousel({ onSelectFilm }: Props) {
  const [index, setIndex] = useState(0);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["films"],
    queryFn: () => apiFetch<FilmsResponse>("/api/films"),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin h-10 w-10 rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 text-lg">
          Chyba: {error instanceof Error ? error.message : "Neznámá chyba"}
        </p>
      </div>
    );
  }

  const films = data?.data ?? [];
  if (films.length === 0) {
    return <p className="text-center text-zinc-500 py-10">Žádné filmy</p>;
  }

  const visible = 3;
  const maxIndex = Math.max(0, films.length - visible);

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(maxIndex, i + 1));

  const visibleFilms = films.slice(index, index + visible);

  return (
    <div className="relative">
      {/* Left arrow */}
      <button
        onClick={prev}
        disabled={index === 0}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 z-10 w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 shadow-md flex items-center justify-center text-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
        aria-label="Předchozí"
      >
        ‹
      </button>

      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
        {visibleFilms.map((film) => (
          <button
            key={film.id}
            onClick={() => onSelectFilm(film.id)}
            className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-lg hover:border-indigo-400 dark:hover:border-indigo-500 transition-all duration-300 text-left cursor-pointer"
          >
            <div className="h-40 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-5xl">🎬</span>
            </div>
            <div className="p-5">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {film.title}
              </h2>
              <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500">
                <span>🎭 {film.genre}</span>
                <span>🕐 {film.duration_minutes} min</span>
                <span className="ml-auto rounded-md bg-indigo-100 dark:bg-indigo-900 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                  {film.rating}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      
      <button
        onClick={next}
        disabled={index >= maxIndex}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 z-10 w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 shadow-md flex items-center justify-center text-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
        aria-label="Další"
      >
        ›
      </button>

      
      <div className="flex justify-center gap-2 mt-6">
        {Array.from({ length: maxIndex + 1 }, (_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`w-2.5 h-2.5 rounded-full transition-colors ${
              i === index
                ? "bg-indigo-500"
                : "bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400"
            }`}
            aria-label={`Strana ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
