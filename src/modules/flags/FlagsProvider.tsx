"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { mockFlags, FlagWithRules } from "@/modules/flags/mockFlags";
import { FlagRule } from "@/modules/flags/rules";

export interface CreateFlagInput {
  name: string;
  key: string;
  description: string;
  owner: string;
  type: FlagWithRules["type"];
  environment: FlagWithRules["environment"];
}

interface FlagsContextValue {
  flags: FlagWithRules[];
  getFlagById: (id: string) => FlagWithRules | undefined;
  getDefaultSimulatorFlag: () => FlagWithRules | undefined;
  toggleFlag: (id: string) => void;
  updateFlagRule: (flagId: string, rule: FlagRule) => void;
  createFlag: (input: CreateFlagInput) => string;
}

const FlagsContext = createContext<FlagsContextValue | null>(null);

const STORAGE_KEY = "flagforge.flags.registry";

export function FlagsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [flags, setFlags] = useState<FlagWithRules[]>(mockFlags);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored) as FlagWithRules[];
        setFlags(parsed);
      }
    } catch (error) {
      console.error("Failed to load flags from localStorage", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
    } catch (error) {
      console.error("Failed to persist flags to localStorage", error);
    }
  }, [flags, isHydrated]);

const value = useMemo<FlagsContextValue>(() => {
  return {
    flags,

    getFlagById: (id: string) => flags.find((flag) => flag.id === id),

    getDefaultSimulatorFlag: () => flags[1] ?? flags[0],

    toggleFlag: (id: string) => {
      setFlags((current) =>
        current.map((flag) =>
          flag.id === id ? { ...flag, enabled: !flag.enabled } : flag
        )
      );
    },

    updateFlagRule: (flagId: string, rule: FlagRule) => {
      setFlags((current) =>
        current.map((flag) =>
          flag.id === flagId
            ? {
                ...flag,
                rules: [rule, ...flag.rules.slice(1)],
              }
            : flag
        )
      );
    },

    createFlag: (input: CreateFlagInput) => {
      const nextId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : String(Date.now());

      const nextFlag: FlagWithRules = {
        id: nextId,
        name: input.name,
        key: input.key,
        description: input.description,
        owner: input.owner,
        type: input.type,
        environment: input.environment,
        enabled: false,
        createdAt: new Date().toISOString().slice(0, 10),
        rules: [
          {
            id: `rule-${nextId}`,
            when: {
              operator: "AND",
              conditions: [
                {
                  field: "country",
                  operator: "equals",
                  value: "BR",
                },
              ],
            },
            rollout:
              input.type === "variant"
                ? [
                    { variant: "A", percentage: 50 },
                    { variant: "B", percentage: 50 },
                  ]
                : undefined,
          },
        ],
      };

      setFlags((current) => [nextFlag, ...current]);

      return nextId;
    },
  };
}, [flags]);

  return (
    <FlagsContext.Provider value={value}>{children}</FlagsContext.Provider>
  );
}

export function useFlags() {
  const context = useContext(FlagsContext);

  if (!context) {
    throw new Error("useFlags must be used within a FlagsProvider");
  }

  return context;
}