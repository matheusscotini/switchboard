import { FlagRule, Condition, ConditionGroup } from "../rules";

type UserContext = Record<string, any>;

export interface ResolutionResult {
  matched: boolean;
  variant: string | null;
  reason: string;
}

/* ------------------ CONDITIONS ------------------ */

function matchCondition(condition: Condition, user: UserContext): boolean {
  const value = user[condition.field];

  switch (condition.operator) {
    case "equals":
      return value === condition.value;
    case "not_equals":
      return value !== condition.value;
    case "contains":
      if (typeof value === "string") {
        return value.includes(String(condition.value));
      }
      return false;
    default:
      return false;
  }
}

function matchGroup(group: ConditionGroup, user: UserContext): boolean {
  const results = group.conditions.map((c) =>
    "conditions" in c ? matchGroup(c, user) : matchCondition(c, user)
  );

  return group.operator === "AND"
    ? results.every(Boolean)
    : results.some(Boolean);
}

/* ------------------ ROLLOUT ------------------ */

function bucketUser(userId: string | number): number {
  // distribuição determinística 0-99
  const hash = String(userId)
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return hash % 100;
}

/* ------------------ RESOLVE ------------------ */

export function resolveFlag(
  user: UserContext,
  rules: FlagRule[]
): ResolutionResult {
  for (const rule of rules) {
    const matched = matchGroup(rule.when, user);

    if (!matched) continue;

    if (rule.rollout && rule.rollout.length > 0) {
      const bucket = bucketUser(user.userId ?? "0");

      let cumulative = 0;
      for (const r of rule.rollout) {
        cumulative += r.percentage;
        if (bucket < cumulative) {
          return {
            matched: true,
            variant: r.variant,
            reason: `Matched rule + rollout bucket ${bucket}/100`
          };
        }
      }
    }

    return {
      matched: true,
      variant: "on",
      reason: "Matched rule without rollout"
    };
  }

  return {
    matched: false,
    variant: "off",
    reason: "No rule matched"
  };
}
