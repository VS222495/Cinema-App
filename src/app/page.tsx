"use client";

import { useState } from "react";
import FilmCarousel from "@/components/FilmCarousel";
import FilmDetail from "@/components/FilmDetail";

import ReservationLookup from "@/components/ReservationLookup";
import ReservationForm from "@/components/ReservationForm";

type View =
  | { type: "carousel" }
  | { type: "film"; filmId: number }
  | { type: "screening"; screeningId: number; filmId: number };

export default function Home() {
  const [view, setView] = useState<View>({ type: "carousel" });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center gap-3">
          <button
            onClick={() => setView({ type: "carousel" })}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <span className="text-3xl">🎥</span>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Cinema App
            </h1>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {view.type === "carousel" && (
          <>
            <p className="text-zinc-600 dark:text-zinc-400 mb-8">
              Aktuální nabídka filmů
            </p>
            <FilmCarousel
              onSelectFilm={(filmId) => setView({ type: "film", filmId })}
            />
            <div className="mt-12 grid gap-8 lg:grid-cols-2">
              <ReservationForm />
              <ReservationLookup />
            </div>
          </>
        )}

        {view.type === "film" && (
          <FilmDetail
            filmId={view.filmId}
            onBack={() => setView({ type: "carousel" })}
            onSelectScreening={(screeningId) =>
              setView({ type: "screening", screeningId, filmId: view.filmId })
            }
          />
        )}

        
      </main>
    </div>
  );
}
