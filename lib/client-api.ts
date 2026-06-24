"use client";

import type { Application, ApplicationStatus, Job, JobStatus, Worker } from "@/lib/types";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {})
    }
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "请求失败");
  }
  return response.json() as Promise<T>;
}

export function getJobsApi(status?: JobStatus) {
  const query = status ? `?status=${status}` : "";
  return request<Job[]>(`/api/jobs${query}`);
}

export function getJobApi(id: string) {
  return request<Job>(`/api/jobs/${id}`);
}

export function createEmployerAndJobApi(input: Record<string, unknown>) {
  return request<Job>("/api/jobs", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function updateJobStatusApi(id: string, status: JobStatus) {
  return request<Job>(`/api/jobs/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export function getApplicationsApi() {
  return request<Application[]>("/api/applications");
}

export function createApplicationApi(jobId: string, worker: Omit<Worker, "id" | "createdAt">) {
  return request<Application>("/api/applications", {
    method: "POST",
    body: JSON.stringify({ jobId, worker })
  });
}

export function updateApplicationStatusApi(id: string, status: ApplicationStatus) {
  return request<Application>(`/api/applications/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export function exportApplicationsCsv(applications: Application[], jobs: Job[]) {
  const rows = applications.map((application) => {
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
