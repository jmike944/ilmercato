import { useSyncExternalStore } from "react";

const nada = () => () => {};

/**
 * Falso en el servidor y al hidratar; verdadero después. Las vistas que leen lo
 * guardado en el navegador esperan a esto para no chocar con el HTML del servidor.
 */
export function useMontado() {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}
