import Link from "next/link";
import { signInWithGoogle } from "../auth/actions";
import styles from "./title.module.css";

const ITEMS = [
  ["/start", "はじめから", styles.start],
  ["/mypage", "つづきから", styles.sub],
] as const;

/** login が true の時は、押すとそのまま Google のログインに進む */
export function TitleMenu({ login }: { login: boolean }) {
  return (
    <div className={styles.menu}>
      {ITEMS.map(([page, label, style]) =>
        login ? (
          <form key={page} action={signInWithGoogle.bind(null, page)}>
            <button type="submit" className={style}>
              {label}
            </button>
          </form>
        ) : (
          <Link key={page} href={page} className={style}>
            {label}
          </Link>
        ),
      )}
    </div>
  );
}
