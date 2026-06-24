"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { loginClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const user = await loginClient(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
      router.push(user.role === "admin" ? "/admin" : "/jobs");
      router.refresh();
    } catch {
      setError("邮箱或密码不正确。");
    }
  }

  return (
    <main className="page narrow">
      <section className="form-header">
        <span className="eyebrow">账号登录</span>
        <h1>登录后再发布或报名。</h1>
        <p>管理员账号：admin@osaka-work.local，初始密码：admin123456。正式上线前请改掉。</p>
      </section>

      <form className="form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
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
            <LogIn size={18} aria-hidden="true" />
            登录
          </button>
          <Link className="button secondary" href="/register">
            没有账号，去注册
          </Link>
        </div>
      </form>
    </main>
  );
}
