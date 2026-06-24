"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import { ComplianceNotice } from "@/components/compliance-notice";
import { getCurrentUserClient } from "@/lib/auth-client";
import { createApplicationApi, getJobApi } from "@/lib/client-api";
import type { Job, PublicUser } from "@/lib/types";

export default function ApplyPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [user, setUser] = useState<PublicUser | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getJobApi(params.id)
      .then(setJob)
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
    getCurrentUserClient().then(({ user }) => setUser(user));
  }, [params.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const legalWorkConfirmed = form.get("legalWorkConfirmed") === "on";
    const displayName = String(form.get("displayName") ?? "").trim();
    const contact = String(form.get("contact") ?? "").trim();
    const availability = String(form.get("availability") ?? "").trim();
    const residenceStatus = String(form.get("residenceStatus") ?? "").trim();

    if (!displayName || !contact || !availability || !residenceStatus) {
      setError("请填写姓名/昵称、联系方式、可工作时间和在留资格类型。");
      return;
    }
    if (!legalWorkConfirmed) {
      setError("需要先确认自己具备合法工作资格，才能提交报名。");
      return;
    }
    if (!job) {
      setError("职位不存在或已经关闭。");
      return;
    }

    try {
      await createApplicationApi(job.id, {
        displayName,
        contact,
        availability,
        residenceStatus,
        languages: String(form.get("languages") ?? "").trim(),
        legalWorkConfirmed
      });
      setSubmitted(true);
      setError("");
      event.currentTarget.reset();
    } catch {
      setError("报名提交失败，请稍后再试。");
    }
  }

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
          这个职位暂时不能报名。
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
    <main className="page narrow">
      <Link className="button secondary" href={`/jobs/${job.id}`}>
        <ArrowLeft size={18} aria-hidden="true" />
        返回职位详情
      </Link>

      <section className="form-header" style={{ marginTop: 20 }}>
        <span className="eyebrow">报名申请</span>
        <h1>{job.titleZh}</h1>
        <p>{job.location} · {job.workDateTime} · {job.wage}</p>
      </section>

      <ComplianceNotice />

      {user === undefined ? (
        <div className="empty-state">账号状态确认中...</div>
      ) : !user ? (
        <div className="empty-state">
          报名前需要先登录或注册工人账号。
          <div className="form-actions">
            <Link className="button" href="/login">
              登录
            </Link>
            <Link className="button secondary" href="/register">
              注册工人账号
            </Link>
          </div>
        </div>
      ) : user.role !== "worker" && user.role !== "admin" ? (
        <div className="empty-state">当前账号不是工人账号，不能报名职位。</div>
      ) : (

      <form className="form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="displayName">姓名或昵称</label>
            <input id="displayName" name="displayName" required placeholder="例如：小王" />
          </div>
          <div className="field">
            <label htmlFor="contact">微信、电话或邮箱</label>
            <input id="contact" name="contact" required placeholder="方便平台联系确认" />
          </div>
          <div className="field">
            <label htmlFor="availability">可工作时间</label>
            <input id="availability" name="availability" required placeholder="例如：6/28 全天可" />
          </div>
          <div className="field">
            <label htmlFor="residenceStatus">在留资格类型</label>
            <input id="residenceStatus" name="residenceStatus" required placeholder="例如：留学、家族滞在、特定技能" />
          </div>
          <div className="field full">
            <label htmlFor="languages">语言能力</label>
            <input id="languages" name="languages" placeholder="例如：中文，日语简单交流" />
          </div>
          <label className="checkbox-row full">
            <input name="legalWorkConfirmed" type="checkbox" />
            <span>我确认自己具备合法打工资格，并会遵守在留资格和可工作时间限制。</span>
          </label>
        </div>

        {error ? <div className="notice">{error}</div> : null}
        {submitted ? <div className="success-box">报名已提交。平台会人工确认后联系你。</div> : null}

        <div className="form-actions">
          <button className="button" type="submit">
            <Send size={18} aria-hidden="true" />
            提交报名
          </button>
        </div>
      </form>
      )}
    </main>
  );
}
