"use client";

import { useQuery } from "@tanstack/react-query";
import { FilmsResponse } from "@/types/film";

async function fetchFilms(): Promise<FilmsResponse> {
  const res = await fetch("https://v0-cinema-api.vercel.app/api/films");
  if (!res.ok) throw new Error("Nepodařilo se načíst filmy");
  return res.json();
}

export default function FilmList() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["films"],
    queryFn: fetchFilms,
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

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {films.map((film) => (
        <div
          key={film.id}
          className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300"
        >
        
          <div className="h-48 bg-gradient-to-br from-red -500 to-purple-600 flex items-center justify-center">
            <span className="text-5xl">🎬</span>
          </div>

          <div className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold leading-tight text-zinc-900 dark:text-zinc-100">
                {film.title}
              </h2>
              <span className="shrink-0 rounded-md bg-indigo-100 dark:bg-indigo-900 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                {film.rating}
              </span>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3">
              {film.description}
            </p>

            <div className="flex items-center gap-3 mt-auto pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-500">
              <span className="inline-flex items-center gap-1">
                🎭 {film.genre}
              </span>
              <span className="inline-flex items-center gap-1">
                🕐 {film.duration_minutes} min
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
