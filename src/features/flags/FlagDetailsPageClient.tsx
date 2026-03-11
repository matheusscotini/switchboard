"use client";

import { useParams, notFound } from "next/navigation";
import { useFlags } from "@/modules/flags/FlagsProvider";
import { FlagDetails } from "@/features/flags/FlagDetails";

export function FlagDetailsPageClient() {
  const params = useParams<{ id: string }>();
  const { getFlagById } = useFlags();

  const flag = getFlagById(params.id);

  if (!flag) {
    notFound();
  }

  return <FlagDetails flag={flag} />;
}