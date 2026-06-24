"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Banknote, CalendarClock, Languages, MapPin } from "lucide-react";
import { ComplianceNotice } from "@/components/compliance-notice";
import { getJobsApi } from "@/lib/client-api";
import type { Job } from "@/lib/types";

function transportLabel(job: Job) {
  if (job.transportSupport === "yes") return "交通费全额";
  if (job.transportSupport === "partial") return "交通费部分";
  return "交通费无";
}

function japaneseLabel(job: Job) {
  if (job.japaneseRequired === "none") return "无需日语";
  if (job.japaneseRequired === "basic") return "基础日语";
  return "日常会话";
}

export default function JobsPage() {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJobsApi("published")
      .then(setJobs)
      .finally(() => setLoading(false));
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesQuery = [job.titleZh, job.location, job.descriptionZh, job.wage]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesLanguage = language === "all" || job.japaneseRequired === language;
      return matchesQuery && matchesLanguage;
    });
  }, [jobs, language, query]);

  return (
    <main className="page">
      <section className="masthead">
        <div className="masthead-copy">
          <span className="eyebrow">大阪及周边短期工作</span>
          <h1>直接看岗位，直接报名。</h1>
          <p>
            已审核的日本雇主岗位会公开展示。报名后由平台人工确认联系，成功出勤后再记录撮合费用。
          </p>
        </div>
        <div className="city-visual" aria-hidden="true" />
      </section>

      <ComplianceNotice />

      <section className="toolbar" aria-label="职位筛选">
        <div className="field">
          <label htmlFor="job-search">搜索职位、地点、工资</label>
          <input
            id="job-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例如：难波、清洁、无需日语"
          />
        </div>
        <div className="field">
          <label htmlFor="language-filter">日语要求</label>
          <select id="language-filter" value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="all">全部</option>
            <option value="none">无需日语</option>
            <option value="basic">基础日语</option>
            <option value="conversational">日常会话</option>
          </select>
        </div>
      </section>

      <section className="jobs-grid" aria-label="公开职位">
        {loading ? (
          <div className="empty-state">正在加载职位...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="empty-state">目前没有符合条件的公开职位。</div>
        ) : (
          filteredJobs.map((job) => (
            <article className="job-card" key={job.id}>
              <div>
                <h2>{job.titleZh}</h2>
                <div className="card-meta">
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
                    {japaneseLabel(job)}
                  </span>
                </div>
                <p>{job.descriptionZh}</p>
                <p>{transportLabel(job)} · {job.experienceRequired === "yes" ? "需要经验" : "无需经验"}</p>
              </div>
              <Link className="button" href={`/jobs/${job.id}`}>
                查看并报名
              </Link>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
