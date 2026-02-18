export type Operator = "equals" | "not_equals" | "contains";

export interface Condition {
  field: string;
  operator: Operator;
  value: string | number | boolean;
}

export interface ConditionGroup {
  operator: "AND" | "OR";
  conditions: (Condition | ConditionGroup)[];
}

export interface Rollout {
  percentage: number; // 0 - 100
  variant: string;
}

export interface FlagRule {
  id: string;
  when: ConditionGroup;
  rollout?: Rollout[];
}
