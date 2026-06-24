import type { Employer, Job } from "@/lib/types";

export const seedEmployers: Employer[] = [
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

export const seedJobs: Job[] = [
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
