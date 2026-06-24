"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Banknote, CalendarClock, Languages, MapPin, Send } from "lucide-react";
import { ComplianceNotice } from "@/components/compliance-notice";
import { getJobApi } from "@/lib/client-api";
import type { Job } from "@/lib/types";

const transportLabels = {
  yes: "提供全额交通费",
  partial: "提供部分交通费",
  no: "不提供交通费"
};

const japaneseLabels = {
  none: "无需日语",
  basic: "基础日语",
  conversational: "日常会话"
};

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJobApi(params.id)
      .then(setJob)
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <main className="page narrow">
        <div className="empty-state">正在加载职位...</div>
      </main>
    );
  }

  if (!job || job.status !== "published") {
    return (
      <main className="page narrow">
        <div className="empty-state">
          这个职位暂未公开或已经关闭。
          <div className="form-actions">
            <Link className="button secondary" href="/jobs">
              <ArrowLeft size={18} aria-hidden="true" />
              返回职位列表
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <Link className="button secondary" href="/jobs">
        <ArrowLeft size={18} aria-hidden="true" />
        返回职位列表
      </Link>

      <div className="detail-grid" style={{ marginTop: 18 }}>
        <article className="detail-panel">
          <span className="eyebrow">{job.employerName}</span>
          <h1>{job.titleZh}</h1>
          <div className="detail-meta">
            <span className="meta-item">
              <MapPin size={16} aria-hidden="true" />
              {job.location}
            </span>
            <span className="meta-item">
              <CalendarClock size={16} aria-hidden="true" />
              {job.workDateTime}
            </span>
            <span className="meta-item">
              <Banknote size={16} aria-hidden="true" />
              {job.wage}
            </span>
            <span className="meta-item">
              <Languages size={16} aria-hidden="true" />
              {japaneseLabels[job.japaneseRequired]}
            </span>
          </div>

          <h2>工作内容</h2>
          <p>{job.descriptionZh}</p>

          <h2 style={{ marginTop: 22 }}>日本語原文</h2>
          <p lang="ja">{job.titleJa}</p>
          <p lang="ja">{job.descriptionJa}</p>
        </article>

        <aside className="side-facts" aria-label="职位条件">
          <div className="fact">
            <strong>支付方式</strong>
            {job.paymentMethod}
          </div>
          <div className="fact">
            <strong>交通费</strong>
            {transportLabels[job.transportSupport]}
          </div>
          <div className="fact">
            <strong>经验要求</strong>
            {job.experienceRequired === "yes" ? "需要相关经验" : "无需经验"}
          </div>
          <ComplianceNotice />
          <Link className="button" href={`/jobs/${job.id}/apply`}>
            <Send size={18} aria-hidden="true" />
            我要报名
          </Link>
        </aside>
      </div>
    </main>
  );
}
