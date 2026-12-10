// Shared Tailwind classes so all buttons and fields look the same.
// Design rule: touch targets at least 56 px high (min-h-14), high contrast.
const button =
  "flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-xl font-bold transition-colors disabled:opacity-50";

export const ui = {
  primary: `${button} bg-slate-900 text-white active:bg-slate-700`,
  secondary: `${button} bg-slate-200 text-slate-900 active:bg-slate-300`,
  danger: `${button} bg-red-600 text-white active:bg-red-700`,
  input:
    "min-h-14 w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg text-slate-900 focus:border-slate-900 focus:outline-none",
  label: "mb-1 block text-base font-semibold text-slate-700",
  card: "rounded-2xl bg-white p-5 shadow",
  error: "rounded-xl bg-red-50 p-4 text-lg text-red-800",
  success: "rounded-xl bg-green-50 p-4 text-lg text-green-800",
};
