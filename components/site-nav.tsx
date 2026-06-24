"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, ClipboardCheck, ListChecks, LogIn, LogOut, PlusCircle, UserPlus } from "lucide-react";
import { getCurrentUserClient, logoutClient } from "@/lib/auth-client";
import type { PublicUser } from "@/lib/types";

export function SiteNav() {
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    getCurrentUserClient().then(({ user }) => setUser(user));
  }, []);

  async function logout() {
    await logoutClient();
    setUser(null);
    window.location.href = "/jobs";
  }

  return (
    <header className="site-header">
      <Link className="brand" href="/jobs" aria-label="Osaka Direct Work">
        <BriefcaseBusiness size={22} aria-hidden="true" />
        <span>Osaka Direct Work</span>
      </Link>
      <nav className="nav-actions" aria-label="主导航">
        <Link href="/jobs">
          <ListChecks size={18} aria-hidden="true" />
          找工作
        </Link>
        <Link href="/employers/post" lang="ja">
          <PlusCircle size={18} aria-hidden="true" />
          求人掲載
        </Link>
        <Link href="/admin">
          <ClipboardCheck size={18} aria-hidden="true" />
          后台
        </Link>
        {user ? (
          <button className="nav-button" type="button" onClick={logout}>
            <LogOut size={18} aria-hidden="true" />
            退出
          </button>
        ) : (
          <>
            <Link href="/login">
              <LogIn size={18} aria-hidden="true" />
              登录
            </Link>
            <Link href="/register">
              <UserPlus size={18} aria-hidden="true" />
              注册
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
