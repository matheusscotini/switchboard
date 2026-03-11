import { resolveFlag } from "./resolveFlag";
import { FlagRule } from "../rules";

const rules: FlagRule[] = [
  {
    id: "rule1",
    when: {
      operator: "AND",
      conditions: [
        { field: "country", operator: "equals", value: "BR" },
        { field: "plan", operator: "equals", value: "PRO" }
      ]
    },
    rollout: [
      { percentage: 50, variant: "A" },
      { percentage: 50, variant: "B" }
    ]
  }
];

const result = resolveFlag(
  { userId: 42, country: "BR", plan: "PRO" },
  rules
);

console.log(result);
