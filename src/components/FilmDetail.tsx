"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { FilmDetailResponse } from "@/types/film";

interface Props {
  filmId: number;
  onBack: () => void;
  onSelectScreening: (screeningId: number) => void;
}

export default function FilmDetail({ filmId, onBack, onSelectScreening }: Props) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["film", filmId],
    queryFn: () => apiFetch<FilmDetailResponse>(`/api/films/${filmId}`),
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
        <button onClick={onBack} className="mt-4 text-indigo-500 hover:underline">
          ← Zpět
        </button>
      </div>
    );
  }

  const film = data!.data;

  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors font-medium"
      >
        ← Zpět na filmy
      </button>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
        <div className="h-48 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <span className="text-6xl">🎬</span>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {film.title}
            </h2>
            <span className="shrink-0 rounded-md bg-indigo-100 dark:bg-indigo-900 px-3 py-1 text-sm font-medium text-indigo-700 dark:text-indigo-300">
              {film.rating}
            </span>
          </div>

          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {film.description}
          </p>

          <div className="flex items-center gap-4 text-sm text-zinc-500">
            <span>🎭 {film.genre}</span>
            <span>🕐 {film.duration_minutes} min</span>
          </div>

         
          {film.screenings && film.screenings.length > 0 ? (
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                Představení
              </h3>
              <div className="grid gap-3">
                {film.screenings.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onSelectScreening(s.id)}
                    className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500 bg-zinc-50 dark:bg-zinc-800 transition-colors text-left"
                  >
                    <div>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        {s.hall_name}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {new Date(s.start_time).toLocaleString("cs-CZ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600 dark:text-indigo-400">
                        {s.price} Kč
                      </p>
                      <p className="text-xs text-zinc-500">
                        {s.available_seats}/{s.total_seats} volných
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-zinc-500 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              Žádná nadcházející představení
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
