"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FlagWithRules } from "@/modules/flags/mockFlags";
import { Condition, ConditionGroup, FlagRule } from "@/modules/flags/rules";
import { useFlags } from "@/modules/flags/FlagsProvider";
import { getFlagMetrics } from "@/modules/flags/mockFlagMetrics";

type FlagDetailsTab = "overview" | "targeting" | "audit";

export function FlagDetails({ flag }: { flag: FlagWithRules }) {
const [activeTab, setActiveTab] = useState<FlagDetailsTab>("overview");
const { updateFlagRule, getFlagById } = useFlags();
const [isEditorOpen, setIsEditorOpen] = useState(false);

const editableFlag = getFlagById(flag.id) ?? flag;

const primaryRule = useMemo(
  () => editableFlag.rules[0],
  [editableFlag.rules]
);

const metrics = useMemo(() => getFlagMetrics(editableFlag.id), [editableFlag.id]);

function handleSaveRule(updatedRule: FlagRule) {
  updateFlagRule(editableFlag.id, updatedRule);
  setIsEditorOpen(false);
}

  return (
    <div className="px-5 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Flag Details
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            {editableFlag.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#8B949E]">
            {editableFlag.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/flags"
            className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
          >
            Back to flags
          </Link>

          <Link
            href={`/simulator?flagId=${editableFlag.id}`}
            className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
          >
            Open in simulator
          </Link>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-3 border-b border-[#1F2730]">
        <TabButton
          isActive={activeTab === "overview"}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </TabButton>

        <TabButton
          isActive={activeTab === "targeting"}
          onClick={() => setActiveTab("targeting")}
        >
          Targeting
        </TabButton>

        <TabButton
          isActive={activeTab === "audit"}
          onClick={() => setActiveTab("audit")}
        >
          Audit Log
        </TabButton>
      </div>

      {activeTab === "overview" && (
        <OverviewTab
          flag={editableFlag}
          primaryRule={primaryRule}
          metrics={metrics}
        />
      )}

      {activeTab === "targeting" && (
        <TargetingTab
          flag={editableFlag}
          primaryRule={primaryRule}
          onEditRules={() => setIsEditorOpen(true)}
        />
      )}

      {activeTab === "audit" && <AuditTab flag={editableFlag} />}

      {isEditorOpen && primaryRule ? (
        <RuleEditorDrawer
          rule={primaryRule}
          flagType={editableFlag.type}
          onClose={() => setIsEditorOpen(false)}
          onSave={handleSaveRule}
        />
      ) : null}
    </div>
  );
}

function OverviewTab({
  flag,
  primaryRule,
  metrics,
}: {
  flag: FlagWithRules;
  primaryRule: FlagWithRules["rules"][number];
  metrics: ReturnType<typeof getFlagMetrics>;
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-6">
        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Overview
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <InfoCard title="Key" value={flag.key} />
            <InfoCard title="Type" value={flag.type} />
            <InfoCard
              title="Status"
              value={flag.enabled ? "Enabled" : "Disabled"}
            />
            <InfoCard title="Owner" value={flag.owner} />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Delivery Metrics
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Rule Evaluations"
              value={formatCompactNumber(metrics.totalEvaluations)}
              helper="Total rule evaluations"
            />
            <MetricCard
              title="Delivery Rate"
              value={`${metrics.exposureRate}%`}
              helper="Users receiving the flag"
            />
            <MetricCard
              title="Evaluation Errors"
              value={`${metrics.errorRate}%`}
              helper="Failed evaluations"
            />
            <MetricCard
              title="Safety Rollbacks"
              value={`${metrics.rollbackEvents}`}
              helper="Recent reversions"
            />
          </div>

          <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <div className="mb-4">
              <p className="text-sm font-medium text-white">Evaluation Volume</p>
              <p className="mt-1 text-sm text-[#8B949E]">
                Daily evaluations for the selected flag
              </p>
            </div>

            <MetricsBarChart data={metrics.series} />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Rule Summary
          </p>

          <div className="mt-5 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <p className="text-sm leading-7 text-[#DCE3EA]">
              IF {formatConditionGroup(primaryRule.when)}
            </p>
          </div>

          {primaryRule.rollout && primaryRule.rollout.length > 0 ? (
            <div className="mt-6">
              <p className="text-sm font-medium text-[#C9D1D9]">
                Active rollout
              </p>

              <div className="mt-4 space-y-3">
                {primaryRule.rollout.map((item) => (
                  <div
                    key={item.variant}
                    className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-white">
                        Variant {item.variant}
                      </span>
                      <span className="text-sm text-[#8B949E]">
                        {item.percentage}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#1F2730]">
                      <div
                        className="h-full rounded-full bg-[#4C9AFF]"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-4 text-sm text-[#8B949E]">
              This flag uses direct delivery without variant distribution.
            </div>
          )}
        </div>
      </section>

      <aside className="space-y-6">
        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Metadata
          </p>

          <div className="mt-5 space-y-4 text-sm text-[#C9D1D9]">
            <MetadataRow label="Environment">
              <EnvironmentBadge environment={flag.environment} />
            </MetadataRow>
            <MetadataRow label="Created At">{flag.createdAt}</MetadataRow>
            <MetadataRow label="Owner">{flag.owner}</MetadataRow>
            <MetadataRow label="Flag ID">{flag.id}</MetadataRow>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Delivery Summary
          </p>

          <div className="mt-5 space-y-4">
            <SummaryRow
              label="Delivery mode"
              value={
                flag.type === "variant" ? "Variant rollout" : "Direct delivery"
              }
            />
            <SummaryRow
              label="State"
              value={flag.enabled ? "Serving traffic" : "Traffic blocked"}
            />
            <SummaryRow label="Rule groups" value={`${flag.rules.length}`} />
          </div>
        </div>
      </aside>
    </div>
  );
}

function TargetingTab({
  flag,
  primaryRule,
  onEditRules,
}: {
  flag: FlagWithRules;
  primaryRule: FlagWithRules["rules"][number];
  onEditRules: () => void;
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="space-y-6">
        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
                Targeting Configuration
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Rule Definition
              </h2>
            </div>

            <button
              type="button"
              onClick={onEditRules}
              className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
            >
              Edit rules
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8B949E]">
              Human-readable rule
            </p>
            <p className="mt-3 text-sm leading-7 text-[#DCE3EA]">
              {formatConditionGroup(primaryRule.when)}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8B949E]">
              Raw targeting payload
            </p>
            <pre className="mt-4 overflow-auto rounded-xl bg-[#091017] p-4 text-sm text-[#C9D1D9]">
              {JSON.stringify(primaryRule, null, 2)}
            </pre>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Rollout Strategy
          </p>

          {primaryRule.rollout && primaryRule.rollout.length > 0 ? (
            <div className="mt-5 space-y-4">
              {primaryRule.rollout.map((item) => (
                <div
                  key={item.variant}
                  className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">
                        Variant {item.variant}
                      </p>
                      <p className="mt-1 text-sm text-[#8B949E]">
                        Traffic allocation for this audience branch
                      </p>
                    </div>

                    <span className="text-sm font-medium text-[#C9D1D9]">
                      {item.percentage}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#1F2730]">
                    <div
                      className="h-full rounded-full bg-[#4C9AFF]"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5 text-sm text-[#8B949E]">
              No rollout branches configured. This flag behaves as a binary
              delivery rule.
            </div>
          )}
        </div>
      </section>

      <aside className="space-y-6">
        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Rule Insights
          </p>

          <div className="mt-5 space-y-4">
            <SummaryRow
              label="Audience type"
              value={
                flag.type === "variant"
                  ? "Segmented rollout"
                  : "Targeted delivery"
              }
            />
            <SummaryRow
              label="Condition operator"
              value={primaryRule.when.operator}
            />
            <SummaryRow
              label="Condition count"
              value={`${primaryRule.when.conditions.length}`}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Simulation Shortcut
          </p>

          <p className="mt-4 text-sm leading-6 text-[#8B949E]">
            Open this flag in the simulator to validate how user attributes
            affect targeting decisions before rollout changes.
          </p>

          <Link
            href={`/simulator?flagId=${flag.id}`}
            className="mt-5 inline-flex rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
          >
            Simulate this flag
          </Link>
        </div>
      </aside>
    </div>
  );
}

function AuditTab({ flag }: { flag: FlagWithRules }) {
  const auditEvents = [
    {
      id: "a1",
      title: "Flag created",
      description: "Initial configuration added to the registry.",
      meta: `Created on ${flag.createdAt}`,
    },
    {
      id: "a2",
      title: flag.enabled ? "Flag enabled" : "Flag disabled",
      description: "Delivery state changed for the active environment.",
      meta: `Environment: ${flag.environment}`,
    },
    {
      id: "a3",
      title: "Targeting updated",
      description:
        "Rule conditions were synchronized with the latest mock definition.",
      meta: `Owner: ${flag.owner}`,
    },
  ];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
        <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
          Audit Timeline
        </p>

        <div className="mt-6 space-y-4">
          {auditEvents.map((event) => (
            <div
              key={event.id}
              className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">{event.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[#8B949E]">
                    {event.description}
                  </p>
                </div>

                <span className="rounded-full border border-[#27313C] px-3 py-1 text-xs text-[#C9D1D9]">
                  Event
                </span>
              </div>

              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#8B949E]">
                {event.meta}
              </p>
            </div>
          ))}
        </div>
      </section>

      <aside className="space-y-6">
        <div className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Audit Summary
          </p>

          <div className="mt-5 space-y-4">
            <SummaryRow label="Recorded events" value="3" />
            <SummaryRow label="Current owner" value={flag.owner} />
            <SummaryRow label="Environment" value={flag.environment} />
          </div>
        </div>
      </aside>
    </div>
  );
}

function RuleEditorDrawer({
  rule,
  flagType,
  onClose,
  onSave,
}: {
  rule: FlagRule;
  flagType: FlagWithRules["type"];
  onClose: () => void;
  onSave: (rule: FlagRule) => void;
}) {
  const [groupOperator, setGroupOperator] = useState<"AND" | "OR">(
    rule.when.operator
  );

  const [conditions, setConditions] = useState<Condition[]>(
    flattenConditions(rule.when)
  );

  const [rollout, setRollout] = useState(
    rule.rollout?.length
      ? rule.rollout
      : flagType === "variant"
      ? [
          { percentage: 50, variant: "A" },
          { percentage: 50, variant: "B" },
        ]
      : []
  );

  function updateCondition(
    index: number,
    patch: Partial<Condition>
  ) {
    setConditions((current) =>
      current.map((condition, currentIndex) =>
        currentIndex === index ? { ...condition, ...patch } : condition
      )
    );
  }

  function addCondition() {
    setConditions((current) => [
      ...current,
      {
        field: "country",
        operator: "equals",
        value: "BR",
      },
    ]);
  }

  function removeCondition(index: number) {
    setConditions((current) => current.filter((_, i) => i !== index));
  }

  function updateRollout(
    index: number,
    patch: { variant?: string; percentage?: number }
  ) {
    setRollout((current) =>
      current.map((item, currentIndex) =>
        currentIndex === index ? { ...item, ...patch } : item
      )
    );
  }

  function addRolloutVariant() {
    setRollout((current) => [
      ...current,
      {
        variant: `Variant ${current.length + 1}`,
        percentage: 0,
      },
    ]);
  }

  function removeRolloutVariant(index: number) {
    setRollout((current) => current.filter((_, i) => i !== index));
  }

  function handleSave() {
    const nextRule: FlagRule = {
      ...rule,
      when: {
        operator: groupOperator,
        conditions,
      },
      rollout: flagType === "variant" ? rollout : undefined,
    };

    onSave(nextRule);
  }

  const rolloutTotal = rollout.reduce(
    (acc, item) => acc + Number(item.percentage || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex">
      <button
        type="button"
        className="flex-1 bg-black/60"
        onClick={onClose}
        aria-label="Close editor overlay"
      />

      <div className="h-full w-full max-w-[640px] overflow-y-auto border-l border-[#1F2730] bg-[#0B0F14] p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
              Rule Editor
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              Edit Targeting Rule
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#8B949E]">
              Update audience conditions and rollout behavior for this flag.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#27313C] bg-[#11161D] px-3 py-2 text-sm text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
          >
            Close
          </button>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#C9D1D9]">
                Group operator
              </span>
              <select
                value={groupOperator}
                onChange={(e) =>
                  setGroupOperator(e.target.value as "AND" | "OR")
                }
                className="h-11 w-full rounded-xl border border-[#27313C] bg-[#0D131A] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
              >
                <option value="AND">AND</option>
                <option value="OR">OR</option>
              </select>
            </label>
          </section>

          <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Conditions</p>
                <p className="mt-1 text-sm text-[#8B949E]">
                  Define which user attributes are required for this rule.
                </p>
              </div>

              <button
                type="button"
                onClick={addCondition}
                className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
              >
                + Add condition
              </button>
            </div>

            <div className="space-y-4">
              {conditions.map((condition, index) => (
                <div
                  key={`${condition.field}-${index}`}
                  className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-medium text-white">
                      Condition {index + 1}
                    </p>

                    {conditions.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeCondition(index)}
                        className="text-sm text-[#FF6B6B] transition hover:opacity-80"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="block">
                      <span className="mb-2 block text-sm text-[#C9D1D9]">
                        Field
                      </span>
                      <input
                        value={condition.field}
                        onChange={(e) =>
                          updateCondition(index, { field: e.target.value })
                        }
                        className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-[#C9D1D9]">
                        Operator
                      </span>
                      <select
                        value={condition.operator}
                        onChange={(e) =>
                          updateCondition(index, {
                            operator: e.target.value as Condition["operator"],
                          })
                        }
                        className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                      >
                        <option value="equals">equals</option>
                        <option value="not_equals">not equals</option>
                        <option value="contains">contains</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-[#C9D1D9]">
                        Value
                      </span>
                      <input
                        value={String(condition.value)}
                        onChange={(e) =>
                          updateCondition(index, { value: e.target.value })
                        }
                        className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {flagType === "variant" ? (
            <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">Rollout</p>
                  <p className="mt-1 text-sm text-[#8B949E]">
                    Configure traffic distribution across variants.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addRolloutVariant}
                  className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
                >
                  + Add variant
                </button>
              </div>

              <div className="space-y-4">
                {rollout.map((item, index) => (
                  <div
                    key={`${item.variant}-${index}`}
                    className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm font-medium text-white">
                        Variant {index + 1}
                      </p>

                      {rollout.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => removeRolloutVariant(index)}
                          className="text-sm text-[#FF6B6B] transition hover:opacity-80"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="block">
                        <span className="mb-2 block text-sm text-[#C9D1D9]">
                          Variant name
                        </span>
                        <input
                          value={item.variant}
                          onChange={(e) =>
                            updateRollout(index, { variant: e.target.value })
                          }
                          className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-sm text-[#C9D1D9]">
                          Percentage
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={item.percentage}
                          onChange={(e) =>
                            updateRollout(index, {
                              percentage: Number(e.target.value),
                            })
                          }
                          className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-[#1F2730] bg-[#091017] px-4 py-3 text-sm text-[#C9D1D9]">
                Total rollout allocation:{" "}
                <strong
                  className={
                    rolloutTotal === 100 ? "text-[#2ECC71]" : "text-[#F2C94C]"
                  }
                >
                  {rolloutTotal}%
                </strong>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-5">
            <p className="text-sm font-medium text-white">Preview</p>
            <pre className="mt-4 overflow-auto rounded-xl bg-[#091017] p-4 text-sm text-[#C9D1D9]">
              {JSON.stringify(
                {
                  id: rule.id,
                  when: {
                    operator: groupOperator,
                    conditions,
                  },
                  rollout: flagType === "variant" ? rollout : undefined,
                },
                null,
                2
              )}
            </pre>
          </section>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#1F2730] pt-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#27313C] bg-[#11161D] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-[#4C9AFF] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

function flattenConditions(group: ConditionGroup): Condition[] {
  const result: Condition[] = [];

  for (const item of group.conditions) {
    if ("conditions" in item) {
      result.push(...flattenConditions(item));
    } else {
      result.push(item);
    }
  }

  return result;
}

function TabButton({
  isActive,
  onClick,
  children,
}: {
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`-mb-px rounded-t-xl border px-4 py-3 text-sm font-medium transition ${
        isActive
          ? "border-[#1F2730] border-b-[#11161D] bg-[#11161D] text-white"
          : "border-transparent text-[#8B949E] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function formatConditionGroup(group: ConditionGroup): string {
  return group.conditions
    .map((condition) => {
      if ("conditions" in condition) {
        return `(${formatConditionGroup(condition)})`;
      }

      const operatorLabel =
        condition.operator === "equals"
          ? "="
          : condition.operator === "not_equals"
          ? "!="
          : "contains";

      return `${condition.field} ${operatorLabel} ${String(condition.value)}`;
    })
    .join(` ${group.operator} `);
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
      <p className="text-sm text-[#8B949E]">{title}</p>
      <p className="mt-2 break-all text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function MetadataRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#1F2730] pb-3 last:border-b-0 last:pb-0">
      <span className="text-[#8B949E]">{label}</span>
      <span className="text-right text-white">{children}</span>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#1F2730] bg-[#0D131A] p-4">
      <p className="text-sm text-[#8B949E]">{label}</p>
      <p className="mt-2 text-sm font-medium text-white">{value}</p>
    </div>
  );
}

function MetricCard({
  title,
  value,
  helper,
}: {
  title: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
      <p className="text-sm text-[#8B949E]">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-[#8B949E]">{helper}</p>
    </div>
  );
}

function MetricsBarChart({
  data,
}: {
  data: { date: string; evaluations: number }[];
}) {
  const maxValue = Math.max(...data.map((item) => item.evaluations), 1);

  return (
    <div className="flex items-end justify-between gap-4 pt-4">
      {data.map((item) => {
        const height = `${Math.max((item.evaluations / maxValue) * 180, 16)}px`;

        return (
          <div
            key={item.date}
            className="flex flex-1 flex-col items-center"
          >
            <div className="mb-2 text-xs text-[#8B949E]">
              {formatCompactNumber(item.evaluations)}
            </div>

            <div className="flex h-[180px] items-end">
              <div
                className="w-12 rounded-t-xl bg-[#4C9AFF] transition hover:opacity-90"
                style={{ height }}
                title={`${item.date}: ${item.evaluations} evaluations`}
              />
            </div>

            <div className="mt-3 text-sm text-[#C9D1D9]">{item.date}</div>
          </div>
        );
      })}
    </div>
  );
}

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function EnvironmentBadge({
  environment,
}: {
  environment: "dev" | "staging" | "prod";
}) {
  const styles = {
    dev: "bg-[#1A2230] text-[#8FB8FF]",
    staging: "bg-[#2C2416] text-[#F2C94C]",
    prod: "bg-[#132A1C] text-[#2ECC71]",
  };

  const labels = {
    dev: "Dev",
    staging: "Staging",
    prod: "Production",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${styles[environment]}`}
    >
      {labels[environment]}
    </span>
  );
}