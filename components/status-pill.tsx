import type { ApplicationStatus, JobStatus } from "@/lib/types";

const jobLabels: Record<JobStatus, string> = {
  pending_review: "待审核",
  published: "已公开",
  closed: "已关闭",
  rejected: "已拒绝"
};

const applicationLabels: Record<ApplicationStatus, string> = {
  submitted: "已报名",
  introduced: "已介绍",
  accepted: "已录用",
  worked: "已出勤",
  cancelled: "已取消"
};

export function JobStatusPill({ status }: { status: JobStatus }) {
  return <span className={`pill ${status}`}>{jobLabels[status]}</span>;
}

export function ApplicationStatusPill({ status }: { status: ApplicationStatus }) {
  return <span className={`pill app-${status}`}>{applicationLabels[status]}</span>;
}
