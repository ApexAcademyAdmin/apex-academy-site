"use client";

import { activeFields, PROFILE_GROUPS, type ProfileValues } from "@/lib/player-profile";
import { Input, Label, Select } from "@/components/ui";
import { DashCard } from "@/components/dashboard/ui";
import { VideoPreview } from "@/components/dashboard/HighlightVideo";

const NUMERIC = ["gpa", "weight", "sat_score", "act_score"];

/** The player profile form, grouped (Player, Baseball, Metrics, …). Position-aware: metrics follow the positions chosen. */
export function ProfileFields({ values, onChange, disabled, intros = {}, idPrefix = "" }: {
  values: ProfileValues;
  onChange: (key: string, value: string) => void;
  disabled?: boolean;
  intros?: Record<string, string>;
  idPrefix?: string;
}) {
  const fields = activeFields(values);
  return (
    <div className="space-y-4">
      {PROFILE_GROUPS.map((g) => {
        const gf = fields.filter((f) => f.group === g);
        if (!gf.length) {
          return g === "Metrics" ? (
            <DashCard key={g} title={g}>
              <p className="text-body-sm text-fg-muted">Select a position above to see the metrics coaches look for.</p>
            </DashCard>
          ) : null;
        }
        return (
          <DashCard key={g} title={g}>
            {intros[g] && <p className="-mt-1 mb-4 text-body-sm text-fg-muted">{intros[g]}</p>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gf.map((f) => {
                const id = idPrefix + f.key;
                return (
                  <div key={f.key} className={f.type === "url" ? "sm:col-span-2" : undefined}>
                    <Label htmlFor={id}>
                      {f.label}
                      {f.optional && <span className="ml-1 font-sans text-micro font-normal normal-case tracking-normal text-fg-subtle">(optional)</span>}
                    </Label>
                    {f.type === "select" ? (
                      <Select id={id} value={values[f.key] ?? ""} disabled={disabled} onChange={(e) => onChange(f.key, e.target.value)}>
                        <option value="">Select</option>
                        {(f.options ?? []).map((o) => {
                          const value = typeof o === "string" ? o : o.value;
                          return <option key={value} value={value}>{typeof o === "string" ? o : o.label}</option>;
                        })}
                      </Select>
                    ) : (
                      <Input
                        id={id}
                        type={f.type === "url" ? "url" : "text"}
                        inputMode={f.group === "Metrics" || NUMERIC.includes(f.key) ? "decimal" : undefined}
                        value={values[f.key] ?? ""}
                        disabled={disabled}
                        placeholder={f.placeholder}
                        onChange={(e) => onChange(f.key, e.target.value)}
                      />
                    )}
                    {f.hint && <p className="mt-1.5 text-micro text-fg-subtle">{f.hint}</p>}
                    {f.key === "highlight_url" && <VideoPreview url={values.highlight_url ?? ""} />}
                  </div>
                );
              })}
            </div>
          </DashCard>
        );
      })}
    </div>
  );
}
