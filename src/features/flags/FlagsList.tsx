"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flag } from "@/modules/flags/types";
import {
  CreateFlagInput,
  useFlags,
} from "@/modules/flags/FlagsProvider";

type EnvironmentFilter = "all" | "dev" | "staging" | "prod";

const defaultCreateValues: CreateFlagInput = {
  name: "",
  key: "",
  description: "",
  owner: "",
  type: "boolean",
  environment: "prod",
};

export function FlagsList() {
  const router = useRouter();
  const { flags, toggleFlag, createFlag } = useFlags();

  const [search, setSearch] = useState("");
  const [environment, setEnvironment] = useState<EnvironmentFilter>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createValues, setCreateValues] =
    useState<CreateFlagInput>(defaultCreateValues);

  const filteredFlags = useMemo(() => {
    return flags.filter((flag) => {
      const matchesSearch = flag.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesEnvironment =
        environment === "all" ? true : flag.environment === environment;

      return matchesSearch && matchesEnvironment;
    });
  }, [flags, search, environment]);

  function handleToggleFlag(flagId: string) {
    toggleFlag(flagId);
  }

  function updateCreateValue<K extends keyof CreateFlagInput>(
    field: K,
    value: CreateFlagInput[K]
  ) {
    setCreateValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleOpenCreate() {
    setCreateValues(defaultCreateValues);
    setIsCreateOpen(true);
  }

  function handleCreateFlag() {
    const normalizedName = createValues.name.trim();
    const normalizedKey = createValues.key
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
    const normalizedDescription = createValues.description.trim();
    const normalizedOwner = createValues.owner.trim();

    if (
      !normalizedName ||
      !normalizedKey ||
      !normalizedDescription ||
      !normalizedOwner
    ) {
      return;
    }

    const nextId = createFlag({
      ...createValues,
      name: normalizedName,
      key: normalizedKey,
      description: normalizedDescription,
      owner: normalizedOwner,
    });

    setIsCreateOpen(false);
    router.push(`/flags/${nextId}`);
  }

  const isCreateDisabled =
    !createValues.name.trim() ||
    !createValues.key.trim() ||
    !createValues.description.trim() ||
    !createValues.owner.trim();

  return (
    <>
      <div className="px-5 py-6 lg:px-8">
        <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-6">
          <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
                Feature Registry
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-white">
                Feature Flags
              </h1>
              <p className="mt-2 text-sm text-[#8B949E]">
                Manage feature delivery rules, rollout status and environments.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="rounded-xl border border-[#27313C] bg-[#0D131A] px-4 py-2.5 text-sm font-medium text-white transition hover:border-[#4C9AFF] hover:text-[#4C9AFF]"
            >
              + Create flag
            </button>
          </div>

          <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px_auto]">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#C9D1D9]">
                Search
              </label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by flag name"
                className="h-11 w-full rounded-xl border border-[#27313C] bg-[#0D131A] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#C9D1D9]">
                Environment
              </label>
              <select
                value={environment}
                onChange={(e) =>
                  setEnvironment(e.target.value as EnvironmentFilter)
                }
                className="h-11 w-full rounded-xl border border-[#27313C] bg-[#0D131A] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
              >
                <option value="all">All environments</option>
                <option value="dev">Dev</option>
                <option value="staging">Staging</option>
                <option value="prod">Production</option>
              </select>
            </div>

            <div className="flex items-end">
              <div className="flex h-11 w-full items-center rounded-xl border border-[#1F2730] bg-[#0D131A] px-4 text-sm text-[#8B949E]">
                {filteredFlags.length} result{filteredFlags.length !== 1 ? "s" : ""}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#1F2730]">
            <table className="w-full text-left">
              <thead className="bg-[#0D131A] text-[#8B949E]">
                <tr>
                  <th className="p-4 text-sm font-medium">Flag</th>
                  <th className="p-4 text-sm font-medium">Type</th>
                  <th className="p-4 text-sm font-medium">Environment</th>
                  <th className="p-4 text-sm font-medium">Status</th>
                  <th className="p-4 text-sm font-medium">Toggle</th>
                </tr>
              </thead>

              <tbody>
                {filteredFlags.length === 0 ? (
                  <tr className="border-t border-[#1F2730]">
                    <td
                      colSpan={5}
                      className="p-8 text-center text-sm text-[#8B949E]"
                    >
                      No flags found for the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredFlags.map((flag) => (
                    <tr
                      key={flag.id}
                      className="border-t border-[#1F2730] bg-[#11161D] transition hover:bg-[#0D131A]"
                    >
                      <td className="p-4">
                        <div>
                          <Link
                            href={`/flags/${flag.id}`}
                            className="font-medium text-white transition hover:text-[#4C9AFF]"
                          >
                            {flag.name}
                          </Link>
                          <p className="mt-1 text-sm text-[#8B949E]">
                            Created at {flag.createdAt}
                          </p>
                        </div>
                      </td>

                      <td className="p-4 text-[#C9D1D9]">{flag.type}</td>

                      <td className="p-4">
                        <EnvironmentBadge environment={flag.environment} />
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                            flag.enabled
                              ? "bg-[#132A1C] text-[#2ECC71]"
                              : "bg-[#2A1616] text-[#FF6B6B]"
                          }`}
                        >
                          {flag.enabled ? "ON" : "OFF"}
                        </span>
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleToggleFlag(flag.id)}
                          className={`relative inline-flex h-7 w-14 items-center rounded-full transition ${
                            flag.enabled ? "bg-[#4C9AFF]" : "bg-[#27313C]"
                          }`}
                          aria-label={`Toggle ${flag.name}`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                              flag.enabled ? "translate-x-8" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {isCreateOpen ? (
        <CreateFlagDrawer
          values={createValues}
          isSaveDisabled={isCreateDisabled}
          onClose={() => setIsCreateOpen(false)}
          onChange={updateCreateValue}
          onSave={handleCreateFlag}
        />
      ) : null}
    </>
  );
}

function CreateFlagDrawer({
  values,
  isSaveDisabled,
  onClose,
  onChange,
  onSave,
}: {
  values: CreateFlagInput;
  isSaveDisabled: boolean;
  onClose: () => void;
  onChange: <K extends keyof CreateFlagInput>(
    field: K,
    value: CreateFlagInput[K]
  ) => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <button
        type="button"
        className="flex-1 bg-black/60"
        onClick={onClose}
        aria-label="Close create flag overlay"
      />

      <div className="h-full w-full max-w-[620px] overflow-y-auto border-l border-[#1F2730] bg-[#0B0F14] p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-[#8B949E]">
              Create Flag
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              New Feature Flag
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#8B949E]">
              Define a new flag entry and generate a default targeting rule.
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
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Display name">
                <input
                  value={values.name}
                  onChange={(e) => onChange("name", e.target.value)}
                  placeholder="Ex: checkout_v3"
                  className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                />
              </FormField>

              <FormField label="Flag key">
                <input
                  value={values.key}
                  onChange={(e) => onChange("key", e.target.value)}
                  placeholder="Ex: checkout_v3"
                  className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                />
              </FormField>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <FormField label="Owner">
                <input
                  value={values.owner}
                  onChange={(e) => onChange("owner", e.target.value)}
                  placeholder="Ex: Growth Team"
                  className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                />
              </FormField>

              <FormField label="Type">
                <select
                  value={values.type}
                  onChange={(e) =>
                    onChange("type", e.target.value as CreateFlagInput["type"])
                  }
                  className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                >
                  <option value="boolean">boolean</option>
                  <option value="variant">variant</option>
                  <option value="json">json</option>
                </select>
              </FormField>
            </div>

            <div className="mt-4">
              <FormField label="Description">
                <textarea
                  value={values.description}
                  onChange={(e) => onChange("description", e.target.value)}
                  placeholder="Describe what this flag controls and who it impacts."
                  rows={4}
                  className="w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 py-3 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                />
              </FormField>
            </div>

            <div className="mt-4">
              <FormField label="Environment">
                <select
                  value={values.environment}
                  onChange={(e) =>
                    onChange(
                      "environment",
                      e.target.value as CreateFlagInput["environment"]
                    )
                  }
                  className="h-11 w-full rounded-xl border border-[#27313C] bg-[#091017] px-4 text-sm text-[#E6EDF3] outline-none transition focus:border-[#4C9AFF]"
                >
                  <option value="dev">Dev</option>
                  <option value="staging">Staging</option>
                  <option value="prod">Production</option>
                </select>
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-[#1F2730] bg-[#11161D] p-5">
            <p className="text-sm font-medium text-white">Preview</p>
            <pre className="mt-4 overflow-auto rounded-xl bg-[#091017] p-4 text-sm text-[#C9D1D9]">
              {JSON.stringify(
                {
                  ...values,
                  enabled: false,
                  defaultRule:
                    values.type === "variant"
                      ? {
                          operator: "AND",
                          conditions: [
                            {
                              field: "country",
                              operator: "equals",
                              value: "BR",
                            },
                          ],
                          rollout: [
                            { variant: "A", percentage: 50 },
                            { variant: "B", percentage: 50 },
                          ],
                        }
                      : {
                          operator: "AND",
                          conditions: [
                            {
                              field: "country",
                              operator: "equals",
                              value: "BR",
                            },
                          ],
                        },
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
            onClick={onSave}
            disabled={isSaveDisabled}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
              isSaveDisabled
                ? "cursor-not-allowed bg-[#27313C] opacity-60"
                : "bg-[#4C9AFF] hover:opacity-90"
            }`}
          >
            Create flag
          </button>
        </div>
      </div>
    </div>
  );
}

function FormField({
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

function EnvironmentBadge({
  environment,
}: {
  environment: Flag["environment"];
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