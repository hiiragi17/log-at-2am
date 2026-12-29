/** このタブでログを見終わった印の名前 (sessionStorage) */
export const SEEN = "intro-seen";

/*
 * 見たかどうかはサーバーで分からないので、最初の描画の前にブラウザで印を付けて、
 * CSS で演出を隠す (title.module.css)。
 */
export const markSeenScript = `try{if(sessionStorage.getItem("${SEEN}")==="1")document.documentElement.setAttribute("data-${SEEN}","")}catch(e){}`;
