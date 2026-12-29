import { readClaims } from "@/lib/supabase/claims";
import { createClient } from "@/lib/supabase/server";
import { AuthPanel } from "./AuthPanel";

type Props = {
  searchParams: Promise<{ login?: string; logout?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const supabase = await createClient();
  const claims = supabase ? await readClaims(supabase) : undefined;
  const { login, logout } = await searchParams;

  return (
    <main>
      <h1>ログは2時に鳴く</h1>
      <p>準備中です。</p>
      <AuthPanel
        state={supabase ? { email: claims?.email ?? null } : null}
        failed={login === "failed" ? "login" : logout === "failed" ? "logout" : undefined}
      />
    </main>
  );
}
