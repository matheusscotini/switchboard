import { Flag } from "./types";
import { FlagRule } from "./rules";

export interface FlagWithRules extends Flag {
  key: string;
  owner: string;
  description: string;
  rules: FlagRule[];
}

export const mockFlags: FlagWithRules[] = [
  {
    id: "1",
    key: "new_dashboard",
    name: "novo_dashboard",
    description: "Controls the new dashboard experience for qualified users.",
    owner: "Growth Team",
    type: "boolean",
    enabled: true,
    environment: "prod",
    createdAt: "2024-01-01",
    rules: [
      {
        id: "rule-1",
        when: {
          operator: "AND",
          conditions: [
            { field: "country", operator: "equals", value: "BR" },
            { field: "plan", operator: "equals", value: "PRO" },
          ],
        },
      },
    ],
  },
  {
    id: "2",
    key: "checkout_v2",
    name: "checkout_v2",
    description: "Gradually rolls out the second version of the checkout flow.",
    owner: "Payments Team",
    type: "variant",
    enabled: false,
    environment: "prod",
    createdAt: "2024-01-03",
    rules: [
      {
        id: "rule-2",
        when: {
          operator: "AND",
          conditions: [
            { field: "country", operator: "equals", value: "BR" },
            { field: "plan", operator: "equals", value: "PRO" },
          ],
        },
        rollout: [
          { percentage: 50, variant: "A" },
          { percentage: 50, variant: "B" },
        ],
      },
    ],
  },
  {
    id: "3",
    key: "new_pricing",
    name: "new_pricing",
    description: "Enables the new pricing presentation in staging.",
    owner: "Monetization Team",
    type: "boolean",
    enabled: true,
    environment: "staging",
    createdAt: "2024-01-05",
    rules: [
      {
        id: "rule-3",
        when: {
          operator: "AND",
          conditions: [
            { field: "country", operator: "equals", value: "US" },
          ],
        },
      },
    ],
  },
  {
    id: "4",
    key: "referral_banner",
    name: "referral_banner",
    description: "Tests referral banner variants in development.",
    owner: "Growth Team",
    type: "variant",
    enabled: false,
    environment: "dev",
    createdAt: "2024-01-08",
    rules: [
      {
        id: "rule-4",
        when: {
          operator: "AND",
          conditions: [
            { field: "country", operator: "equals", value: "BR" },
          ],
        },
        rollout: [
          { percentage: 80, variant: "control" },
          { percentage: 20, variant: "variant" },
        ],
      },
    ],
  },
  {
    id: "5",
    key: "smart_retry_payment",
    name: "smart_retry_payment",
    description: "Delivers smart retry configuration for failed payments.",
    owner: "Risk Team",
    type: "json",
    enabled: true,
    environment: "prod",
    createdAt: "2024-01-12",
    rules: [
      {
        id: "rule-5",
        when: {
          operator: "AND",
          conditions: [
            { field: "plan", operator: "equals", value: "PRO" },
          ],
        },
      },
    ],
  },
];

export function getFlagById(id: string) {
  return mockFlags.find((flag) => flag.id === id);
}

export function getDefaultSimulatorFlag() {
  return mockFlags[1] ?? mockFlags[0];
}