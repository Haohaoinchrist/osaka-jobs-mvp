"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { ComplianceNotice } from "@/components/compliance-notice";
import { getCurrentUserClient } from "@/lib/auth-client";
import { createEmployerAndJobApi } from "@/lib/client-api";
import type { PublicUser } from "@/lib/types";

export default function EmployerPostPage() {
  const [user, setUser] = useState<PublicUser | null | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUserClient().then(({ user }) => setUser(user));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const required = [
      "companyName",
      "contactName",
      "employerContact",
      "titleJa",
      "titleZh",
      "location",
      "workDateTime",
      "wage",
      "paymentMethod",
      "descriptionJa",
      "descriptionZh"
    ];
    const values = Object.fromEntries(form.entries());
    const missing = required.some((key) => !String(values[key] ?? "").trim());

    if (missing) {
      setError("必須項目をすべて入力してください。工资、时间、地点和联系方式不能为空。");
      return;
    }

    try {
      await createEmployerAndJobApi({
        companyName: String(values.companyName),
        contactName: String(values.contactName),
        employerContact: String(values.employerContact),
        titleJa: String(values.titleJa),
        titleZh: String(values.titleZh),
        location: String(values.location),
        workDateTime: String(values.workDateTime),
        wage: String(values.wage),
        paymentMethod: String(values.paymentMethod),
        descriptionJa: String(values.descriptionJa),
        descriptionZh: String(values.descriptionZh),
        transportSupport: String(values.transportSupport),
        japaneseRequired: String(values.japaneseRequired),
        experienceRequired: String(values.experienceRequired)
      });
      setSubmitted(true);
      setError("");
      event.currentTarget.reset();
    } catch {
      setError("送信に失敗しました。入力内容を確認してもう一度お試しください。");
    }
  }

  return (
    <main className="page narrow" lang="ja">
      <section className="form-header">
        <span className="eyebrow">雇用主向け</span>
        <h1>求人を掲載する</h1>
        <p>投稿内容は公開前に確認されます。中国語訳があると応募者が判断しやすくなります。</p>
      </section>

      <ComplianceNotice tone="employer" />

      {user === undefined ? (
        <div className="empty-state">账号状态确认中...</div>
      ) : !user ? (
        <div className="empty-state">
          求人を掲載するには雇用主アカウントでログインしてください。
          <div className="form-actions">
            <Link className="button" href="/login">
              登录
            </Link>
            <Link className="button secondary" href="/register">
              注册雇主账号
            </Link>
          </div>
        </div>
      ) : user.role !== "employer" && user.role !== "admin" ? (
        <div className="empty-state">当前账号不是雇主账号，不能发布招聘。</div>
      ) : (

      <form className="form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="companyName">会社名・店舗名</label>
            <input id="companyName" name="companyName" required />
          </div>
          <div className="field">
            <label htmlFor="contactName">担当者名</label>
            <input id="contactName" name="contactName" required />
          </div>
          <div className="field full">
            <label htmlFor="employerContact">連絡先</label>
            <input id="employerContact" name="employerContact" required placeholder="メール、電話、LINEなど" />
          </div>
          <div className="field">
            <label htmlFor="titleJa">求人タイトル</label>
            <input id="titleJa" name="titleJa" required />
          </div>
          <div className="field">
            <label htmlFor="titleZh">中国語タイトル</label>
            <input id="titleZh" name="titleZh" required />
          </div>
          <div className="field">
            <label htmlFor="location">勤務地</label>
            <input id="location" name="location" required placeholder="大阪市中央区難波" />
          </div>
          <div className="field">
            <label htmlFor="workDateTime">勤務日時</label>
            <input id="workDateTime" name="workDateTime" required placeholder="7月1日 10:00-15:00" />
          </div>
          <div className="field">
            <label htmlFor="wage">賃金</label>
            <input id="wage" name="wage" required placeholder="時給 1,200円" />
          </div>
          <div className="field">
            <label htmlFor="paymentMethod">支払方法</label>
            <input id="paymentMethod" name="paymentMethod" required placeholder="銀行振込、現金など" />
          </div>
          <div className="field">
            <label htmlFor="transportSupport">交通費</label>
            <select id="transportSupport" name="transportSupport" defaultValue="partial">
              <option value="yes">全額支給</option>
              <option value="partial">一部支給</option>
              <option value="no">支給なし</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="japaneseRequired">日本語レベル</label>
            <select id="japaneseRequired" name="japaneseRequired" defaultValue="basic">
              <option value="none">不要</option>
              <option value="basic">簡単な日本語</option>
              <option value="conversational">日常会話</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="experienceRequired">経験</label>
            <select id="experienceRequired" name="experienceRequired" defaultValue="no">
              <option value="no">未経験可</option>
              <option value="yes">経験者のみ</option>
            </select>
          </div>
          <div className="field full">
            <label htmlFor="descriptionJa">仕事内容</label>
            <textarea id="descriptionJa" name="descriptionJa" required />
          </div>
          <div className="field full">
            <label htmlFor="descriptionZh">中国語の仕事内容</label>
            <textarea id="descriptionZh" name="descriptionZh" required />
          </div>
        </div>

        {error ? <div className="notice">{error}</div> : null}
        {submitted ? <div className="success-box">求人を受け付けました。公開前に管理者が確認します。</div> : null}

        <div className="form-actions">
          <button className="button" type="submit">
            <Send size={18} aria-hidden="true" />
            審査に送信
          </button>
        </div>
      </form>
      )}
    </main>
  );
}
