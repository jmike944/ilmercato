import type { Rol } from "@/lib/data/grupo";
import {
  CalendarHeart,
  CalendarRange,
  DoorOpen,
  FileText,
  LayoutDashboard,
  LayoutGrid,
  Megaphone,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface ItemNav {
  href: string;
  nombre: string;
  /** Nombre en la barra de pestañas del celular, si el completo no cabe */
  corto?: string;
  icono: LucideIcon;
  roles: Rol[];
}

export const NAV: ItemNav[] = [
  {
    href: "/grupo",
    nombre: "Resumen del grupo",
    corto: "Grupo",
    icono: LayoutGrid,
    roles: ["direccion"],
  },
  {
    href: "/hoy",
    nombre: "Clientes de hoy",
    corto: "Hoy",
    icono: CalendarHeart,
    roles: ["direccion", "hostess", "marketing"],
  },
  {
    href: "/recepcion",
    nombre: "Recepción",
    icono: DoorOpen,
    roles: ["direccion", "hostess"],
  },
  {
    href: "/clientes",
    nombre: "Clientes",
    icono: Users,
    roles: ["direccion", "hostess", "eventos", "marketing"],
  },
  {
    href: "/cotizaciones",
    nombre: "Cotizaciones",
    icono: FileText,
    roles: ["direccion", "eventos"],
  },
  {
    href: "/eventos",
    nombre: "Eventos",
    icono: CalendarRange,
    roles: ["direccion", "eventos", "almacen"],
  },
  {
    href: "/campanas",
    nombre: "Campañas",
    icono: Megaphone,
    roles: ["direccion", "marketing"],
  },
  {
    href: "/presupuestos",
    nombre: "Presupuestos",
    icono: Wallet,
    roles: ["direccion", "almacen"],
  },
  {
    href: "/mantenimiento",
    nombre: "Mantenimiento",
    icono: Wrench,
    roles: ["direccion", "almacen", "mantenimiento"],
  },
  {
    href: "/tableros",
    nombre: "Tableros",
    icono: LayoutDashboard,
    roles: ["direccion", "marketing"],
  },
];

export function inicioDeRol(rol: Rol) {
  // La hostess abre en la recepción de su restaurante.
  if (rol === "hostess") return "/recepcion";
  return NAV.find((n) => n.roles.includes(rol))?.href ?? "/hoy";
}
