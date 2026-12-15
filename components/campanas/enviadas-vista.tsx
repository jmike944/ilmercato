"use client";

import { EncabezadoCampanas } from "./comun";
import { Enviadas } from "./enviadas";

export function EnviadasVista() {
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCampanas actual="/campanas/enviadas" />
      <Enviadas />
    </div>
  );
}
