"use client";

import { FormEvent, useEffect, useState } from "react";
import { Expense, supabase } from "@/lib/supabase";

export default function Home() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState("");
  const [content, setContent] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchExpenses() {
      const { data, error } = await supabase
        .from("expenses")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError("지출 내역을 불러오지 못했습니다.");
        setLoading(false);
        return;
      }

      setExpenses(data ?? []);
      setLoading(false);
    }

    fetchExpenses();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!date || !amount || !content.trim()) return;

    setSaving(true);
    setError(null);

    const { data, error } = await supabase
      .from("expenses")
      .insert({
        date,
        amount: Number(amount),
        description: content.trim(),
      })
      .select()
      .single();

    setSaving(false);

    if (error) {
      setError("저장에 실패했습니다. 다시 시도해 주세요.");
      return;
    }

    setExpenses((prev) => [data, ...prev]);
    setAmount("");
    setContent("");
  };

  const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-4 py-12 dark:from-zinc-950 dark:via-zinc-900 dark:to-indigo-950">
      <main className="mx-auto w-full max-w-lg">
        <header className="mb-10 text-center">
          <p className="mb-2 text-sm font-medium tracking-wide text-indigo-600 dark:text-indigo-400">
            EXPENSE TRACKER
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            나의 AI 가계부
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            지출 내역을 기록하고 관리하세요
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-200/80 bg-white/80 p-6 shadow-xl shadow-zinc-200/50 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-none">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="date"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                날짜
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="amount"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                금액
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-400">
                  ₩
                </span>
                <input
                  id="amount"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-3 pl-8 pr-4 text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="content"
                className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                내용
              </label>
              <input
                id="content"
                type="text"
                placeholder="예: 점심 식사, 교통비"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                required
              />
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "저장 중..." : "저장하기"}
            </button>
          </form>
        </section>

        {loading ? (
          <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            불러오는 중...
          </p>
        ) : expenses.length > 0 ? (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                지출 내역
              </h2>
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                총 {totalAmount.toLocaleString()}원
              </span>
            </div>

            <ul className="space-y-3">
              {expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-white/70 px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {expense.description}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {expense.date}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {expense.amount.toLocaleString()}원
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </div>
  );
}
