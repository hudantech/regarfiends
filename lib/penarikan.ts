"use client";

import { useSyncExternalStore } from "react";
import { parsePhone } from "@/lib/kontak";

// Penarikan penghasilan ke e-wallet, disimpan di browser ini sampai ada server.

export const E_WALLETS = ["GoPay", "OVO", "DANA", "ShopeePay", "LinkAja"] as const;
export const MIN_PENARIKAN = 10_000;

export type Penarikan = { id: string; createdAt: number; wallet: string; phone: string; name: string; amount: number };
export type FormPenarikan = { wallet: string; phone: string; name: string; amount: number };
export type GalatPenarikan = Partial<Record<keyof FormPenarikan, string>>;

export function cekPenarikan(f: FormPenarikan, saldo: number): GalatPenarikan {
  const e: GalatPenarikan = {};
  if (!(E_WALLETS as readonly string[]).includes(f.wallet)) e.wallet = "Pilih e-wallet tujuan.";
  if (!parsePhone(f.phone)) e.phone = "Isi nomor HP yang terdaftar di e-wallet, mis. 081234567890.";
  if (f.name.trim().length < 3) e.name = "Isi nama pemilik akun e-wallet.";
  if (!Number.isInteger(f.amount) || f.amount < MIN_PENARIKAN) e.amount = "Penarikan minimal Rp10.000.";
  else if (f.amount > saldo) e.amount = "Jumlahnya melebihi saldo yang bisa dicairkan.";
  return e;
}

const KEY = "regarfriends:penarikan";
const EMPTY: Penarikan[] = [];
const listeners = new Set<() => void>();
let cache: Penarikan[] | null = null;

function read(): Penarikan[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    return EMPTY;
  }
}

function subscribe(listener: () => void) {
  // Tab lain menarik saldo: baca ulang supaya sisa saldonya sama.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    cache = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(next: Penarikan[]) {
  localStorage.setItem(KEY, JSON.stringify(next));
  cache = next;
  listeners.forEach((l) => l());
}

export function getPenarikan(): Penarikan[] {
  cache ??= read();
  return cache;
}

export function ajukanPenarikan(f: FormPenarikan): Penarikan {
  const now = Date.now();
  const item: Penarikan = { ...f, id: `wd-${now}`, createdAt: now, name: f.name.trim(), phone: parsePhone(f.phone) ?? f.phone };
  write([item, ...read()]);
  return item;
}

export function hapusSemuaPenarikan() {
  write([]);
}

export function usePenarikan(): Penarikan[] {
  return useSyncExternalStore(subscribe, getPenarikan, () => EMPTY);
}
