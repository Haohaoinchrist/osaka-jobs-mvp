"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, RotateCw } from "lucide-react";
import { ApplicationStatusPill, JobStatusPill } from "@/components/status-pill";
import { getCurrentUserClient } from "@/lib/auth-client";
import {
  exportApplicationsCsv,
  getApplicationsApi,
  getJobsApi,
  updateApplicationStatusApi,
  updateJobStatusApi
} from "@/lib/client-api";
import type { Application, ApplicationStatus, Job, JobStatus, PublicUser } from "@/lib/types";

const jobActions: { status: JobStatus; label: string; className?: string }[] = [
  { status: "published", label: "通过公开", className: "success" },
  { status: "closed", label: "关闭" },
  { status: "rejected", label: "拒绝", className: "danger" }
];

const applicationActions: { status: ApplicationStatus; label: string; className?: string }[] = [
  { status: "introduced", label: "已介绍" },
  { status: "accepted", label: "已录用", className: "success" },
  { status: "worked", label: "已出勤/计费", className: "success" },
  { status: "cancelled", label: "取消", className: "danger" }
];

export default function AdminPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [user, setUser] = useState<PublicUser | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const [nextJobs, nextApplications] = await Promise.all([getJobsApi(), getApplicationsApi()]);
    setJobs(nextJobs);
    setApplications(nextApplications);
    setLoading(false);
  }

  useEffect(() => {
    getCurrentUserClient().then(({ user }) => {
      setUser(user);
      if (user?.role === "admin") refresh();
      else setLoading(false);
    });
  }, []);

  if (user === undefined) {
    return (
      <main className="page narrow">
        <div className="empty-state">账号状态确认中...</div>
      </main>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <main className="page narrow">
        <div className="empty-state">
          后台只允许管理员登录后进入。
          <div className="form-actions">
            <Link className="button" href="/login">
              管理员登录
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="masthead-copy" style={{ marginBottom: 22 }}>
        <span className="eyebrow">管理后台</span>
        <h1>审核职位，跟进报名。</h1>
        <p>第一版用人工审核和人工确认出勤，成功后把报名标记为“已出勤/计费”。</p>
      </section>

      <div className="form-actions" style={{ marginBottom: 18 }}>
        <button className="button secondary" type="button" onClick={refresh}>
          <RotateCw size={18} aria-hidden="true" />
          刷新
        </button>
        <button className="button secondary" type="button" onClick={() => exportApplicationsCsv(applications, jobs)}>
          <Download size={18} aria-hidden="true" />
          导出报名 CSV
        </button>
      </div>

      <div className="admin-stack">
        <section className="admin-panel">
          <h2>职位审核</h2>
          {loading ? (
            <p>正在加载...</p>
          ) : jobs.length === 0 ? (
            <p>暂无职位。</p>
          ) : (
            jobs.map((job) => (
              <div className="admin-row" key={job.id}>
                <div>
                  <JobStatusPill status={job.status} />
                  <h3>{job.titleZh}</h3>
                  <p>{job.employerName} · {job.location} · {job.workDateTime} · {job.wage}</p>
                  <p lang="ja">{job.titleJa}</p>
                </div>
                <div className="admin-actions">
                  {jobActions.map((action) => (
                    <button
                      className={`button ${action.className ?? "secondary"}`}
                      key={action.status}
                      type="button"
                      onClick={async () => {
                        await updateJobStatusApi(job.id, action.status);
                        await refresh();
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>

        <section className="admin-panel">
          <h2>报名跟进</h2>
          {loading ? (
            <p>正在加载...</p>
          ) : applications.length === 0 ? (
            <p>暂无报名。</p>
          ) : (
            applications.map((application) => {
              const job = jobs.find((item) => item.id === application.jobId);
              return (
                <div className="admin-row" key={application.id}>
                  <div>
                    <ApplicationStatusPill status={application.status} />
                    <h3>{application.worker.displayName}</h3>
                    <p>{job?.titleZh ?? "职位已不存在"} · {job?.location ?? ""}</p>
                    <p>
                      联系方式：{application.worker.contact} · 可工作：{application.worker.availability} · 在留：
                      {application.worker.residenceStatus}
                    </p>
                    <p>语言：{application.worker.languages || "未填写"} · 费用状态：{application.feeStatus}</p>
                  </div>
                  <div className="admin-actions">
                    {applicationActions.map((action) => (
                      <button
                        className={`button ${action.className ?? "secondary"}`}
                        key={action.status}
                        type="button"
                        onClick={async () => {
                          await updateApplicationStatusApi(application.id, action.status);
                          await refresh();
                        }}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
