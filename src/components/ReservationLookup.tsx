"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { ReservationsListResponse } from "@/types/film";

const emailSchema = z.object({
  email: z.string().email("Neplatný email"),
});

type EmailForm = z.infer<typeof emailSchema>;

export default function ReservationLookup() {
  const queryClient = useQueryClient();
  const [searchEmail, setSearchEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailForm>({
    resolver: zodResolver(emailSchema),
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["reservations", searchEmail],
    queryFn: () =>
      apiFetch<ReservationsListResponse>(
        `/api/reservations?email=${encodeURIComponent(searchEmail!)}`
      ),
    enabled: !!searchEmail,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch<{ success: boolean; message: string }>(
        `/api/reservations/${id}`,
        { method: "DELETE" }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reservations", searchEmail],
      });
    },
  });

  const onSubmit = (form: EmailForm) => {
    setSearchEmail(form.email);
  };

  const reservations = data?.data ?? [];

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm space-y-6">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
        Moje rezervace
      </h2>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex gap-3 items-start"
      >
        <div className="flex-1">
          <input
            {...register("email")}
            type="email"
            placeholder="Zadejte email..."
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors"
        >
          Hledat
        </button>
      </form>

      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 rounded-full border-4 border-indigo-500 border-t-transparent" />
        </div>
      )}

      {isError && (
        <p className="text-red-500">
          {error instanceof Error ? error.message : "Chyba"}
        </p>
      )}

      {searchEmail && !isLoading && reservations.length === 0 && (
        <p className="text-zinc-500 text-center py-4">
          Žádné rezervace pro {searchEmail}
        </p>
      )}

      {reservations.length > 0 && (
        <div className="space-y-3">
          {reservations.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {r.film_title ?? `Představení #${r.screening_id}`}
                  </p>
                  {r.start_time && (
                    <p className="text-sm text-zinc-500">
                      {new Date(r.start_time).toLocaleString("cs-CZ")}
                      {r.hall_name && ` · ${r.hall_name}`}
                    </p>
                  )}
                  <p className="text-sm text-zinc-500">
                    Místa: {r.seat_numbers.join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      r.status === "confirmed"
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                        : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                    }`}
                  >
                    {r.status === "confirmed" ? "Potvrzeno" : "Zrušeno"}
                  </span>
                  {r.status === "confirmed" && (
                    <button
                      onClick={() => cancelMutation.mutate(r.id)}
                      disabled={cancelMutation.isPending}
                      className="block mt-2 text-xs text-red-500 hover:text-red-700 hover:underline disabled:opacity-50"
                    >
                      Zrušit
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
