import { Ionicons } from "@expo/vector-icons";

type Icono = keyof typeof Ionicons.glyphMap;

/** Íconos que se pueden elegir para una meta (se guardan por su nombre). */
export const ICONOS_META: { valor: string; icono: Icono; texto: string }[] = [
  { valor: "wallet", icono: "wallet-outline", texto: "Ahorro" },
  { valor: "airplane", icono: "airplane-outline", texto: "Viaje" },
  { valor: "car", icono: "car-outline", texto: "Auto" },
  { valor: "home", icono: "home-outline", texto: "Casa" },
  { valor: "laptop", icono: "laptop-outline", texto: "Tecnología" },
  { valor: "school", icono: "school-outline", texto: "Estudios" },
  { valor: "cart", icono: "cart-outline", texto: "Compras" },
  { valor: "gift", icono: "gift-outline", texto: "Regalo" },
];

/** Ícono de una meta guardada; las antiguas («piggy-bank», «beer») caen en uno válido. */
export function iconoMeta(valor: string | null | undefined): Icono {
  return ICONOS_META.find((i) => i.valor === valor)?.icono ?? "wallet-outline";
}
