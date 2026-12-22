import { useI18n } from "@/i18n/LanguageProvider";

/** 15–20 against 2–3 minutes, drawn to scale. */
export function BuildTime() {
  const s = useI18n().t.architecture.build;
  return (
    <dl className="xp-build">
      <dt>{s.beforeLabel}</dt>
      <dd style={{ "--minutes": 20 } as React.CSSProperties}>{s.beforeValue}</dd>
      <dt>{s.afterLabel}</dt>
      <dd className="is-after" style={{ "--minutes": 3 } as React.CSSProperties}>
        {s.afterValue}
      </dd>
    </dl>
  );
}
