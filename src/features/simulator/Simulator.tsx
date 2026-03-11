"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { resolveFlag } from "@/modules/flags/engine/resolveFlag";
import { FlagWithRules } from "@/modules/flags/mockFlags";
import { ConditionGroup } from "@/modules/flags/rules";

export function Simulator({ flag }: { flag: FlagWithRules }) {
  const [userId, setUserId] = useState("42");
  const [country, setCountry] = useState("BR");
  const [plan, setPlan] = useState("FREE");

  const result = useMemo(() => {
    return resolveFlag(
      { userId, country, plan },
      flag.rules
    );
  }, [userId, country, plan, flag.rules]);

  const variantLabel = result.variant?.toUpperCase() ?? "OFF";
  const isMatched = result.matched;
  const primaryRule = flag.rules[0];

  return (
    <div className="px-5 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
            Simulation Workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Flag Simulator
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#8B949E]">
            Validate how a selected feature flag resolves for different user
            attributes before rollout changes are applied.
          </p>
        </div>

        <Link
          href={`/flags/${flag.id}`}
          className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
        >
          Open flag details
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <div className="mb-8">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#8B949E]">
              Active Flag
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              {flag.name}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#8B949E]">
              {flag.description}
            </p>
          </div>

          <div className="space-y-5">
            <Field label="User ID">
              <input
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Ex: 42"
                className="h-11 w-full rounded-xl border border-[#27313C] bg-[#0D131A] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
              />
            </Field>

            <Field label="Country">
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value.toUpperCase())}
                placeholder="Ex: BR"
                className="h-11 w-full rounded-xl border border-[#27313C] bg-[#0D131A] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
              />
            </Field>

            <Field label="Plan">
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#27313C] bg-[#0D131A] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
              >
                <option value="FREE">FREE</option>
                <option value="PRO">PRO</option>
              </select>
            </Field>
          </div>

          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8B949E]">
                Flag metadata
              </p>

              <div className="mt-3 space-y-2 text-sm text-[#C9D1D9]">
                <p>
                  Key: <strong>{flag.key}</strong>
                </p>
                <p>
                  Type: <strong>{flag.type}</strong>
                </p>
                <p>
                  Environment: <strong>{formatEnvironment(flag.environment)}</strong>
                </p>
                <p>
                  Owner: <strong>{flag.owner}</strong>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8B949E]">
                Active rule
              </p>
              <div className="mt-3 text-sm leading-6 text-[#C9D1D9]">
                {primaryRule ? (
                  <>
                    {formatConditionGroup(primaryRule.when)}
                    {primaryRule.rollout?.length ? (
                      <>
                        <br />
                        Rollout:
                        {" "}
                        {primaryRule.rollout
                          .map(
                            (item) => `${item.variant} (${item.percentage}%)`
                          )
                          .join(" • ")}
                      </>
                    ) : null}
                  </>
                ) : (
                  "No targeting rules configured for this flag."
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <div className="flex flex-col gap-4 border-b border-[#1F2730] pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
                Resolution
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Decision Result for User
              </h2>
            </div>

            <span
              className={`inline-flex w-fit items-center rounded-full px-4 py-2 text-sm font-semibold ${
                isMatched
                  ? "bg-[#132A1C] text-[#2ECC71]"
                  : "bg-[#2A1616] text-[#FF6B6B]"
              }`}
            >
              {variantLabel}
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <InfoCard title="Matched Rule" value={result.matched ? "Yes" : "No"} />
            <InfoCard title="Variant" value={result.variant ?? "off"} />
            <InfoCard
              title="Delivery State"
              value={flag.enabled ? "Flag enabled" : "Flag disabled"}
            />
          </div>

          <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <p className="text-sm font-medium text-[#8B949E]">Decision Reason</p>
            <p className="mt-3 text-sm leading-7 text-[#DCE3EA]">
              {result.reason}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <p className="text-sm font-medium text-[#8B949E]">Simulation Input</p>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <MiniInfoCard label="User ID" value={userId} />
              <MiniInfoCard label="Country" value={country} />
              <MiniInfoCard label="Plan" value={plan} />
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
            <p className="text-sm font-medium text-[#8B949E]">Payload Preview</p>
            <pre className="mt-4 overflow-auto rounded-xl bg-[#091017] p-4 text-sm text-[#C9D1D9]">
              {JSON.stringify(
                {
                  selectedFlag: {
                    id: flag.id,
                    key: flag.key,
                    name: flag.name,
                    type: flag.type,
                    environment: flag.environment,
                  },
                  input: { userId, country, plan },
                  output: result,
                },
                null,
                2
              )}
            </pre>
          </div>
        </section>
      </div>
    </div>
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

function formatEnvironment(environment: "dev" | "staging" | "prod") {
  if (environment === "prod") return "Production";
  if (environment === "staging") return "Staging";
  return "Development";
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[#C9D1D9]">
        {label}
      </span>
      {children}
    </label>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#1F2730] bg-[#0D131A] p-5">
      <p className="text-sm text-[#8B949E]">{title}</p>
      <p className="mt-2 text-lg font-semibold text-[#E6EDF3]">{value}</p>
    </div>
  );
}

function MiniInfoCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#1F2730] bg-[#091017] p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-[#8B949E]">
        {label}
      </p>
      <p className="mt-2 text-sm font-medium text-white">{value}</p>
    </div>
  );
}