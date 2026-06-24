"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { registerClient } from "@/lib/auth-client";
import type { UserRole } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 8) {
      setError("密码至少需要 8 位。");
      return;
    }

    try {
      const user = await registerClient({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password,
        role: String(form.get("role") ?? "worker") as UserRole
      });
      router.push(user.role === "employer" ? "/employers/post" : "/jobs");
      router.refresh();
    } catch {
      setError("注册失败。这个邮箱可能已经被使用。");
    }
  }

  return (
    <main className="page narrow">
      <section className="form-header">
        <span className="eyebrow">创建账号</span>
        <h1>选择身份，开始使用。</h1>
        <p>找工作的人注册为工人，发布岗位的人注册为雇主。后台管理员不开放自助注册。</p>
      </section>

      <form className="form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">姓名或昵称</label>
            <input id="name" name="name" required />
          </div>
          <div className="field">
            <label htmlFor="role">身份</label>
            <select id="role" name="role" defaultValue="worker">
              <option value="worker">我要找工作</option>
              <option value="employer">我要发布招聘</option>
            </select>
          </div>
          <div className="field full">
            <label htmlFor="email">邮箱</label>
            <input id="email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div className="field full">
            <label htmlFor="password">密码</label>
            <input id="password" name="password" type="password" required placeholder="至少 8 位" />
          </div>
        </div>
        {error ? <div className="notice">{error}</div> : null}
        <div className="form-actions">
          <button className="button" type="submit">
            <UserPlus size={18} aria-hidden="true" />
            注册并登录
          </button>
          <Link className="button secondary" href="/login">
            已有账号，去登录
          </Link>
        </div>
      </form>
    </main>
  );
}
