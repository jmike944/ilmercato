"use client";

import { ThemeProvider } from "next-themes";
import { DemoProvider } from "@/lib/store";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { RegistroSW } from "./registro-sw";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <DemoProvider>
        <TooltipProvider>{children}</TooltipProvider>
        {/* En el celular los avisos salen arriba de la barra de pestañas */}
        <Toaster position="bottom-right" mobileOffset={{ bottom: 104 }} />
        <RegistroSW />
      </DemoProvider>
    </ThemeProvider>
  );
}
