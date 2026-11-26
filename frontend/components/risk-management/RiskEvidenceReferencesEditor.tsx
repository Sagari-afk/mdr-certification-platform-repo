"use client";

import type { RiskEvidenceReference } from "@/lib/project-store";

type Props = {
  idPrefix: string;
  label: string;
  references: RiskEvidenceReference[];
  onChange: (references: RiskEvidenceReference[]) => void;
};

function createReferenceId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `evidence-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function RiskEvidenceReferencesEditor({
  idPrefix,
  label,
  references,
  onChange,
}: Props) {
  return (
    <fieldset className="risk-evidence-editor p-3.5 m-0 col-span-full min-w-0 border border-line-soft rounded-lg">
      <legend>{label}</legend>
      <p>
        Add HTTP or HTTPS links to supporting records. These links will appear
        in the generated report.
      </p>
      {references.map((reference, index) => (
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] [align-items:end] gap-3 mb-3 max-[650px]:grid-cols-1" key={reference.id}>
          <div className="risk-form-field flex flex-col gap-[7px] min-w-0">
            <label htmlFor={`${idPrefix}-evidence-${reference.id}-label`}>
              Evidence title / reference
            </label>
            <input
              id={`${idPrefix}-evidence-${reference.id}-label`}
              type="text"
              value={reference.label}
              onChange={(event) =>
                onChange(
                  references.map((item, itemIndex) =>
                    itemIndex === index
                      ? { ...item, label: event.target.value }
                      : item,
                  ),
                )
              }
              placeholder="Validation report, clinical study, test record..."
            />
          </div>
          <div className="risk-form-field flex flex-col gap-[7px] min-w-0">
            <label htmlFor={`${idPrefix}-evidence-${reference.id}-url`}>
              Evidence URL
            </label>
            <input
              id={`${idPrefix}-evidence-${reference.id}-url`}
              type="url"
              value={reference.url}
              onChange={(event) =>
                onChange(
                  references.map((item, itemIndex) =>
                    itemIndex === index
                      ? { ...item, url: event.target.value }
                      : item,
                  ),
                )
              }
              placeholder="https://..."
            />
          </div>
          <button
            className="px-2 py-[5px] border border-[#f1c8c8] rounded bg-[#fffafa] text-[#9f3030] text-xs hover:bg-[#fff0f0] min-h-9.5"
            type="button"
            onClick={() =>
              onChange(references.filter((item) => item.id !== reference.id))
            }
            aria-label={`Remove evidence reference ${index + 1}`}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        className="secondary-button mt-0.5"
        type="button"
        onClick={() =>
          onChange([
            ...references,
            { id: createReferenceId(), label: "", url: "" },
          ])
        }
      >
        + Add evidence link
      </button>
    </fieldset>
  );
}
