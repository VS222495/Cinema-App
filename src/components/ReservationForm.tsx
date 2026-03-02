"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { ReservationResponse } from "@/types/film";

const reservationSchema = z.object({
  screening_id: z
    .number({ error: "Musí být kladné celé číslo" })
    .int("Musí být celé číslo")
    .positive("Musí být kladné číslo"),
  customer_name: z.string().min(2, "Jméno musí mít alespoň 2 znaky"),
  customer_email: z.string().email("Neplatný email"),
  seat_numbers: z
    .string()
    .min(1, "Zadejte alespoň jedno místo")
    .refine(
      (val) => {
        const nums = val.split(",").map((s) => s.trim());
        return nums.every((n) => /^\d+$/.test(n) && parseInt(n) > 0);
      },
      { message: "Zadejte čísla míst oddělená čárkou (např. 1, 2, 3)" }
    ),
});

type FormData = z.infer<typeof reservationSchema>;

export default function ReservationForm() {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(reservationSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: {
      screening_id: number;
      customer_name: string;
      customer_email: string;
      seat_numbers: number[];
    }) =>
      apiFetch<ReservationResponse>("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: (res) => {
      setSuccessMsg(
        `Rezervace #${res.data.id} vytvořena! Místa: ${res.data.seat_numbers.join(", ")} · Status: ${res.data.status}`
      );
      reset();
    },
    onError: () => {
      setSuccessMsg(null);
    },
  });

  const onSubmit = (formData: FormData) => {
    setSuccessMsg(null);
    const seatNumbers = formData.seat_numbers
      .split(",")
      .map((s) => parseInt(s.trim()));

    mutation.mutate({
      screening_id: formData.screening_id,
      customer_name: formData.customer_name,
      customer_email: formData.customer_email,
      seat_numbers: seatNumbers,
    });
  };

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm space-y-6">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
        Nová rezervace
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
       
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            ID představení
          </label>
          <input
            {...register("screening_id", { valueAsNumber: true })}
            type="number"
            min={1}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="1"
          />
          {errors.screening_id && (
            <p className="text-red-500 text-xs mt-1">
              {errors.screening_id.message}
            </p>
          )}
        </div>

        
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Jméno
          </label>
          <input
            {...register("customer_name")}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Jan Novák"
          />
          {errors.customer_name && (
            <p className="text-red-500 text-xs mt-1">
              {errors.customer_name.message}
            </p>
          )}
        </div>

        
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Email
          </label>
          <input
            {...register("customer_email")}
            type="email"
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="jan@example.com"
          />
          {errors.customer_email && (
            <p className="text-red-500 text-xs mt-1">
              {errors.customer_email.message}
            </p>
          )}
        </div>

      
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Čísla míst (oddělená čárkou)
          </label>
          <input
            {...register("seat_numbers")}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="5, 6, 7"
          />
          {errors.seat_numbers && (
            <p className="text-red-500 text-xs mt-1">
              {errors.seat_numbers.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {mutation.isPending ? "Odesílám..." : "Rezervovat"}
        </button>

        {mutation.isError && (
          <p className="text-red-500 text-sm">
            {mutation.error instanceof Error
              ? mutation.error.message
              : "Chyba při rezervaci"}
          </p>
        )}
      </form>

      {successMsg && (
        <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300">
          {successMsg}
        </div>
      )}
    </div>
  );
}
