"use client";

import Link from "next/link";
import { toast } from "sonner";
import { LoaderCircle, Lock, Megaphone } from "lucide-react";
import { useDemo } from "@/lib/store";
import { hace, numero, pct, plural } from "@/lib/formato";
import { cuentaPublico, publicoDe } from "@/lib/meta";
import type { Lista, Miembro } from "@/lib/listas";
import { Avance, Panel, PanelHeader, Pill } from "@/components/kit";
import { Button } from "@/components/ui/button";

/** En el detalle de una lista: mandarla a Meta como público para anuncios. */
export function PublicoMetaPanel({
  lista,
  miembros,
}: {
  lista: Lista;
  miembros: Miembro[];
}) {
  const { estado, reloj, listo, mandarListaAMeta, quitarListaDeMeta } =
    useDemo();
  const cuenta = estado.meta.cuenta;
  const publico = publicoDe(estado, lista.id);
  const n = cuentaPublico(miembros, publico?.tasa ?? 0);

  return (
    <Panel>
      <PanelHeader
        title="Anuncios en Facebook e Instagram"
        as="h2"
        right={
          publico ? (
            publico.listo ? (
              <Pill tono="ok" punto>
                Lista en Meta
              </Pill>
            ) : (
              <Pill
                tono="revisar"
                icono={<LoaderCircle className="animate-spin" />}
              >
                Sincronizando
              </Pill>
            )
          ) : undefined
        }
      />
      {!listo ? null : !cuenta ? (
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          Conecta Meta para mostrarle anuncios a esta lista, o para dejarla
          fuera de un anuncio y buscar gente nueva.{" "}
          <Link
            href="/campanas/meta"
            className="text-talavera-ink hover:underline"
          >
            Conectar Meta
          </Link>
        </p>
      ) : !publico ? (
        <>
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            Manda la lista a Meta para mostrarles anuncios a estos clientes, o
            para excluirlos de un anuncio. Van{" "}
            <span className="text-foreground">
              {numero(n.enviados)} de {numero(miembros.length)}
            </span>
            : solo quienes aceptaron promociones.
          </p>
          <p className="mt-2 flex gap-2 text-[12.5px] leading-snug text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Teléfono y correo van codificados: Meta solo los compara con sus
            cuentas y no puede leerlos.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            disabled={!n.enviados}
            onClick={() => {
              mandarListaAMeta(lista.id);
              toast.success("Lista mandada a Meta", {
                description: `Meta está buscando a ${plural(n.enviados, "persona", "personas")}.`,
              });
            }}
          >
            <Megaphone />
            Mandar a Meta como público
          </Button>
        </>
      ) : !publico.listo ? (
        <p className="mt-3 flex items-center gap-2 text-[13px] text-muted-foreground">
          Meta está buscando a {plural(n.enviados, "persona", "personas")} de la
          lista…
        </p>
      ) : (
        <>
          <p className="mt-3 text-[13.5px]">
            {numero(n.encontrados)} de{" "}
            {plural(n.enviados, "persona encontrada", "personas encontradas")}{" "}
            en Meta{" "}
            <span className="text-muted-foreground">
              ({pct(n.enviados ? n.encontrados / n.enviados : 0)})
            </span>
          </p>
          <Avance
            className="mt-2"
            valor={n.enviados ? n.encontrados / n.enviados : 0}
            tono="talavera"
          />
          <p className="mt-2.5 text-[12.5px] leading-snug text-muted-foreground">
            Se actualiza sola cada día; última vez{" "}
            {hace(publico.actualizado, reloj)}. Sirve para mostrarles un anuncio
            o para excluirlos. Los demás no tienen cuenta con ese teléfono o
            correo.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              render={
                <Link
                  href={`/campanas/nueva?lista=${lista.id}&canal=anuncio`}
                />
              }
              nativeButton={false}
            >
              <Megaphone />
              Crear anuncio con esta lista
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                quitarListaDeMeta(lista.id);
                toast.success("Lista quitada de Meta");
              }}
            >
              Quitar de Meta
            </Button>
          </div>
        </>
      )}
    </Panel>
  );
}
