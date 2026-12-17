import type { Metadata } from "next";
import { GoogleCalendarVista } from "@/components/eventos/google-calendar";

export const metadata: Metadata = { title: "Google Calendar" };

export default function Page() {
  return <GoogleCalendarVista />;
}
