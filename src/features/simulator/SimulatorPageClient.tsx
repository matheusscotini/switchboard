"use client";

import { notFound, useSearchParams } from "next/navigation";
import { useFlags } from "@/modules/flags/FlagsProvider";
import { Simulator } from "@/features/simulator/Simulator";

export function SimulatorPageClient() {
  const searchParams = useSearchParams();
  const { getFlagById, getDefaultSimulatorFlag } = useFlags();

  const flagId = searchParams.get("flagId");
  const selectedFlag = flagId
    ? getFlagById(flagId)
    : getDefaultSimulatorFlag();

  if (!selectedFlag) {
    notFound();
  }

  return <Simulator flag={selectedFlag} />;
}