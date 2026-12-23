export type Kontak = { kind: "hp" | "email"; value: string };

/** Nomor HP Indonesia dalam bentuk 08…; null bila tidak valid. */
export function parsePhone(input: string): string | null {
  const digits = input.replace(/[\s().-]/g, "").replace(/^(\+62|62)/, "0");
  return /^08\d{8,11}$/.test(digits) ? digits : null;
}

/** Satu kolom untuk nomor HP atau email; jenisnya dikenali dari isinya. */
export function parseKontak(input: string): Kontak | null {
  const text = input.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return { kind: "email", value: text.toLowerCase() };
  const phone = parsePhone(text);
  return phone ? { kind: "hp", value: phone } : null;
}
