"use client";

import type { Application, ApplicationStatus, Employer, Job, JobStatus, Worker } from "@/lib/types";

const JOBS_KEY = "osaka-direct-work.jobs";
const EMPLOYERS_KEY = "osaka-direct-work.employers";
const APPLICATIONS_KEY = "osaka-direct-work.applications";

const now = () => new Date().toISOString();

const makeId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

const seedEmployers: Employer[] = [
  {
    id: "emp_seed_1",
    companyName: "難波ホテル清掃パートナー",
    contactName: "田中",
    contactMethod: "tanaka@example.jp / 080-0000-0000",
    reviewStatus: "verified",
    createdAt: "2026-06-20T09:00:00.000Z"
  },
  {
    id: "emp_seed_2",
    companyName: "梅田イベント設営",
    contactName: "佐藤",
    contactMethod: "sato@example.jp",
    reviewStatus: "pending",
    createdAt: "2026-06-22T09:00:00.000Z"
  }
];

const seedJobs: Job[] = [
  {
    id: "job_seed_1",
    employerId: "emp_seed_1",
    employerName: "難波ホテル清掃パートナー",
    titleJa: "ホテル客室清掃スタッフ",
    titleZh: "难波酒店客房清洁",
    location: "大阪市中央区難波",
    workDateTime: "6月28日 10:00-15:00",
    wage: "時給 1,250円",
    paymentMethod: "勤務後3営業日以内に銀行振込",
    descriptionJa: "客室のベッドメイク、浴室清掃、アメニティ補充。制服貸与。",
    descriptionZh: "整理床铺、清洁浴室、补充房间用品。提供制服。",
    transportSupport: "partial",
    japaneseRequired: "basic",
    experienceRequired: "no",
    employerContact: "tanaka@example.jp / 080-0000-0000",
    status: "published",
    createdAt: "2026-06-20T10:00:00.000Z"
  },
  {
    id: "job_seed_2",
    employerId: "emp_seed_2",
    employerName: "梅田イベント設営",
    titleJa: "イベント会場の搬入補助",
    titleZh: "梅田活动会场搬入辅助",
    location: "大阪市北区梅田",
    workDateTime: "7月2日 08:00-12:00",
    wage: "日給 6,000円",
    paymentMethod: "当日現金払い",
    descriptionJa: "什器の搬入、椅子の配置、終了後の片付け補助。",
    descriptionZh: "搬入器材、摆放椅子、结束后协助收拾。",
    transportSupport: "no",
    japaneseRequired: "none",
    experienceRequired: "yes",
    employerContact: "sato@example.jp",
    status: "pending_review",
    createdAt: "2026-06-22T09:00:00.000Z"
  }
];

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) {
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getJobs() {
  return read<Job[]>(JOBS_KEY, seedJobs).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getPublishedJobs() {
  return getJobs().filter((job) => job.status === "published");
}

export function getJob(id: string) {
  return getJobs().find((job) => job.id === id);
}

export function createEmployerAndJob(input: Omit<Job, "id" | "employerId" | "employerName" | "status" | "createdAt"> & {
  companyName: string;
  contactName: string;
}) {
  const employers = read<Employer[]>(EMPLOYERS_KEY, seedEmployers);
  const employer: Employer = {
    id: makeId(),
    companyName: input.companyName,
    contactName: input.contactName,
    contactMethod: input.employerContact,
    reviewStatus: "pending",
    createdAt: now()
  };
  const job: Job = {
    id: makeId(),
    employerId: employer.id,
    employerName: input.companyName,
    titleJa: input.titleJa,
    titleZh: input.titleZh,
    location: input.location,
    workDateTime: input.workDateTime,
    wage: input.wage,
    paymentMethod: input.paymentMethod,
    descriptionJa: input.descriptionJa,
    descriptionZh: input.descriptionZh,
    transportSupport: input.transportSupport,
    japaneseRequired: input.japaneseRequired,
    experienceRequired: input.experienceRequired,
    employerContact: input.employerContact,
    status: "pending_review",
    createdAt: now()
  };

  write(EMPLOYERS_KEY, [employer, ...employers]);
  write(JOBS_KEY, [job, ...getJobs()]);
  return job;
}

export function updateJobStatus(id: string, status: JobStatus) {
  const jobs = getJobs().map((job) => (job.id === id ? { ...job, status } : job));
  write(JOBS_KEY, jobs);
}

export function getApplications() {
  return read<Application[]>(APPLICATIONS_KEY, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createApplication(jobId: string, workerInput: Omit<Worker, "id" | "createdAt">) {
  const worker: Worker = {
    ...workerInput,
    id: makeId(),
    createdAt: now()
  };
  const application: Application = {
    id: makeId(),
    jobId,
    workerId: worker.id,
    worker,
    status: "submitted",
    feeStatus: "unbilled",
    createdAt: now()
  };
  write(APPLICATIONS_KEY, [application, ...getApplications()]);
  return application;
}

export function updateApplicationStatus(id: string, status: ApplicationStatus) {
  const applications = getApplications().map((application) => {
    if (application.id !== id) return application;
    return {
      ...application,
      status,
      feeStatus: status === "worked" ? "billed" : application.feeStatus
    };
  });
  write(APPLICATIONS_KEY, applications);
}

export function exportApplicationsCsv() {
  const jobs = getJobs();
  const rows = getApplications().map((application) => {
    const job = jobs.find((item) => item.id === application.jobId);
    return [
      application.createdAt,
      application.status,
      application.feeStatus,
      job?.titleZh ?? "",
      job?.location ?? "",
      application.worker.displayName,
      application.worker.contact,
      application.worker.availability,
      application.worker.residenceStatus,
      application.worker.languages,
      application.worker.legalWorkConfirmed ? "yes" : "no"
    ];
  });
  const header = [
    "createdAt",
    "applicationStatus",
    "feeStatus",
    "jobTitle",
    "location",
    "workerName",
    "workerContact",
    "availability",
    "residenceStatus",
    "languages",
    "legalWorkConfirmed"
  ];
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
