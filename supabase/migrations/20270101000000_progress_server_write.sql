-- progress は、順番の解放に使うので、本人が直接書き換えられないようにする。
-- 本人は読むだけ。書き込みは、正解を確かめたサーバー (service_role) が行う。
revoke insert, update, delete on public.progress from authenticated;
