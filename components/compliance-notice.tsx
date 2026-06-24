import { ShieldCheck } from "lucide-react";

export function ComplianceNotice({ tone = "worker" }: { tone?: "worker" | "employer" }) {
  return (
    <section className="notice" aria-label="合规提示">
      <ShieldCheck size={20} aria-hidden="true" />
      <p>
        {tone === "employer"
          ? "掲載前に労働条件を確認します。雇用主は日本の労働法令を守り、賃金・時間・仕事内容を正確に記載してください。"
          : "平台不提供签证或法律保证。报名者需要自行确认在留资格、资格外活动许可和可工作时间，雇主需遵守日本劳动法规。"}
      </p>
    </section>
  );
}
