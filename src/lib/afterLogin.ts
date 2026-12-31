/** ログインの後に戻る画面を覚える Cookie */
export const AFTER_LOGIN = "after-login";

/** よそのサイトへ飛ばされないように、決めた画面だけを使う */
export const afterLoginPage = (value: unknown) => (value === "/start" ? "/start" : "/mypage");
