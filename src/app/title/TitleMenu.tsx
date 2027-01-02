import Link from "next/link";
import { signInWithGoogle } from "../auth/actions";
import styles from "./title.module.css";

type Item = readonly [page: "/start" | "/mypage", label: string];
const START: Item = ["/start", "はじめから"];
const CONTINUE: Item = ["/mypage", "つづきから"];

type Props = {
  /** true の時は、押すとそのまま Google のログインに進む */
  login: boolean;
  /** 保存したデータがあるか。無ければ「つづきから」は出さない */
  saved: boolean;
};

export function TitleMenu({ login, saved }: Props) {
  // ログインするまで、遊んだことがあるかは分からない。マイページは、まだの人を名前の画面へ送る
  const items = login ? [["/mypage", "はじめから"] as Item] : saved ? [CONTINUE, START] : [START];

  return (
    <div className={styles.menu}>
      {items.map(([page, label]) =>
        login ? (
          <form key={page} action={signInWithGoogle.bind(null, page)}>
            <button type="submit" className={styles.item}>
              {label}
            </button>
          </form>
        ) : (
          <Link key={page} href={page} className={styles.item}>
            {label}
          </Link>
        ),
      )}
    </div>
  );
}
