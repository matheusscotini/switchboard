export type FlagType = "boolean" | "variant" | "json";

export interface Flag {
  id: string;
  name: string;
  description?: string;
  type: FlagType;
  enabled: boolean;
  environment: "dev" | "staging" | "prod";
  createdAt: string;
}
