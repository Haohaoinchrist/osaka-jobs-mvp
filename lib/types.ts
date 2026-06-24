export type JobStatus = "pending_review" | "published" | "closed" | "rejected";

export type ApplicationStatus =
  | "submitted"
  | "introduced"
  | "accepted"
  | "worked"
  | "cancelled";

export type Employer = {
  id: string;
  companyName: string;
  contactName: string;
  contactMethod: string;
  reviewStatus: "pending" | "verified";
  createdAt: string;
};

export type Job = {
  id: string;
  employerId: string;
  employerName: string;
  titleJa: string;
  titleZh: string;
  location: string;
  workDateTime: string;
  wage: string;
  paymentMethod: string;
  descriptionJa: string;
  descriptionZh: string;
  transportSupport: "yes" | "no" | "partial";
  japaneseRequired: "none" | "basic" | "conversational";
  experienceRequired: "yes" | "no";
  employerContact: string;
  status: JobStatus;
  createdAt: string;
};

export type Worker = {
  id: string;
  displayName: string;
  contact: string;
  availability: string;
  residenceStatus: string;
  languages: string;
  legalWorkConfirmed: boolean;
  createdAt: string;
};

export type Application = {
  id: string;
  jobId: string;
  workerId: string;
  worker: Worker;
  status: ApplicationStatus;
  feeStatus: "unbilled" | "billed" | "paid";
  createdAt: string;
};

export type UserRole = "worker" | "employer" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
};

export type PublicUser = Omit<User, "passwordHash">;

export type Session = {
  id: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
};
