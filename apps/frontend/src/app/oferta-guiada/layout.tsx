import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Oferta Guiada · Auton Health",
  description:
    "Tour didático e interativo da oferta Auton Health, dividido em 16 passos.",
};

export default function OfertaGuiadaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
