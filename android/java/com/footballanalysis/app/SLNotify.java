package com.footballanalysis.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.drawable.Icon;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** 경기 알림: 관심 경기 목록(웹에서 받음)을 저장해 두고, 알람으로 깨어나 점수를 확인해 알림을 띄운다. */
public final class SLNotify {
    static final String PREF = "sl_notify";
    static final String CH_LIVE = "sl_live", CH_START = "sl_start";
    static final String TICK = "com.footballanalysis.app.TICK";

    private SLNotify() {}

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREF, Context.MODE_PRIVATE); }

    static boolean allowed(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false;
        return nm != null && nm.areNotificationsEnabled();
    }

    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel a = new NotificationChannel(CH_LIVE, "득점·경기 결과", NotificationManager.IMPORTANCE_HIGH);
        a.setDescription("관심 경기의 시작, 득점, 종료");
        nm.createNotificationChannel(a);
        NotificationChannel b = new NotificationChannel(CH_START, "경기 시작 전 알림", NotificationManager.IMPORTANCE_DEFAULT);
        b.setDescription("관심 경기 시작 몇 분 전");
        nm.createNotificationChannel(b);
    }

    private static Icon smallIcon() {
        int s = 96;
        Bitmap bm = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(0xFFFFFFFF);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(9);
        cv.drawCircle(s / 2f, s / 2f, s / 2f - 6, p);
        p.setStyle(Paint.Style.FILL);
        Path pent = new Path();
        for (int i = 0; i < 5; i++) {
            double a = Math.PI * 2 * i / 5 - Math.PI / 2;
            float x = (float) (s / 2f + Math.cos(a) * s * 0.2), y = (float) (s / 2f + Math.sin(a) * s * 0.2);
            if (i == 0) pent.moveTo(x, y); else pent.lineTo(x, y);
        }
        pent.close();
        cv.drawPath(pent, p);
        return Icon.createWithBitmap(bm);
    }

    static void show(Context c, String ch, int nid, String title, String body, String fid) {
        if (!allowed(c)) return;
        channels(c);
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (fid != null && fid.length() > 0) i.putExtra("fid", fid);
        PendingIntent pi = PendingIntent.getActivity(c, nid, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, ch) : new Notification.Builder(c);
        b.setSmallIcon(smallIcon()).setColor(0xFF13704D).setContentTitle(title).setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body)).setContentIntent(pi).setAutoCancel(true)
                .setShowWhen(true).setWhen(System.currentTimeMillis()).setCategory(Notification.CATEGORY_EVENT);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(nid, b.build());
    }

    // ───── 알람 ─────
    static PendingIntent tickIntent(Context c) {
        Intent i = new Intent(c, SLReceiver.class).setAction(TICK);
        return PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void wakeAt(Context c, long atMs) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        if (atMs <= 0) { am.cancel(tickIntent(c)); return; }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, tickIntent(c));
    }

    static JSONArray watch(Context c) {
        try { return new JSONArray(prefs(c).getString("watch", "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    static JSONObject opts(Context c) {
        try { return new JSONObject(prefs(c).getString("opts", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    /** 다음에 깨어날 시각: 진행 중(또는 곧 시작) 경기가 있으면 몇 분 뒤, 아니면 다음 경기 알림 시각 */
    static void reschedule(Context c) {
        JSONArray w = watch(c);
        JSONObject o = opts(c);
        if (!o.optBoolean("on", true) || w.length() == 0) { wakeAt(c, 0); return; }
        long now = System.currentTimeMillis() / 1000, next = Long.MAX_VALUE;
        int before = o.optInt("before", 10);
        SharedPreferences sp = prefs(c);
        for (int i = 0; i < w.length(); i++) {
            JSONObject g = w.optJSONObject(i);
            if (g == null) continue;
            long ts = g.optLong("ts");
            String id = g.optString("id");
            if (sp.getBoolean("end_" + id, false) || now > ts + 5 * 3600) continue;
            if (before > 0 && !sp.getBoolean("pre_" + id, false) && ts - before * 60L > now) next = Math.min(next, ts - before * 60L);
            if (now >= ts - 180) next = Math.min(next, now + (g.optInt("poll", 180)));
            else next = Math.min(next, ts - 60);
        }
        wakeAt(c, next == Long.MAX_VALUE ? 0 : Math.max(now + 30, next) * 1000);
    }

    static String get(String url) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(10000);
        h.setReadTimeout(15000);
        h.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) ScoreLab");
        if (url.contains("daum.net")) h.setRequestProperty("Referer", "https://sports.daum.net/");
        try (InputStream in = h.getInputStream()) {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            return bo.toString("UTF-8");
        } finally { h.disconnect(); }
    }

    /** {state: pre|in|post, h, a, d} */
    static String[] status(JSONObject g) throws Exception {
        String url = g.optString("url");
        if (url.startsWith(SLProxy.JL)) return SLJl.status(get(url));
        JSONObject j = new JSONObject(get(url));
        if (url.contains("daum.net")) {
            JSONObject d = j.getJSONObject("document");
            String s = d.optString("gameStatus", "").toUpperCase();
            String st = s.contains("CANCEL") ? "cancel" : s.equals("END") || s.startsWith("FINAL") ? "post" : s.equals("") || s.equals("BEFORE") || s.equals("READY") || s.contains("POSTPONE") ? "pre" : "in";
            JSONObject hh = d.optJSONObject("home"), aa = d.optJSONObject("away");
            return new String[]{st, hh == null || hh.isNull("result") ? "" : hh.optString("result", ""), aa == null || aa.isNull("result") ? "" : aa.optString("result", ""), d.optString("periodType", "")};
        }
        JSONObject stt = j.optJSONObject("status");
        JSONObject ty = stt == null ? null : stt.optJSONObject("type");
        String state = ty == null ? "pre" : ty.optString("state", "pre");
        String hs = "", as = "";
        JSONArray comps = j.optJSONArray("competitions");
        JSONArray cs = comps == null || comps.length() == 0 ? null : comps.getJSONObject(0).optJSONArray("competitors");
        if (cs != null) for (int i = 0; i < cs.length(); i++) {
            JSONObject x = cs.getJSONObject(i);
            if ("home".equals(x.optString("homeAway"))) hs = x.optString("score", ""); else as = x.optString("score", "");
        }
        return new String[]{state, hs, as, ty == null ? "" : ty.optString("shortDetail", "")};
    }

    static void tick(Context c) {
        JSONArray w = watch(c);
        JSONObject o = opts(c);
        if (!o.optBoolean("on", true)) { wakeAt(c, 0); return; }
        long now = System.currentTimeMillis() / 1000;
        int before = o.optInt("before", 10);
        SharedPreferences sp = prefs(c);
        SharedPreferences.Editor ed = sp.edit();
        long t0 = System.currentTimeMillis();
        for (int i = 0; i < w.length(); i++) {
            if (System.currentTimeMillis() - t0 > 40000) break; // 리시버 시간 제한 안에서 끝내기
            JSONObject g = w.optJSONObject(i);
            if (g == null) continue;
            String id = g.optString("id"), H = g.optString("h"), A = g.optString("a"), lg = g.optString("lg"), fid = g.optString("fid");
            String sport = g.optString("sp", "soccer");
            long ts = g.optLong("ts");
            int nid = (int) (Math.abs((long) id.hashCode()) % 100000) + 1000;
            if (sp.getBoolean("end_" + id, false) || now > ts + 5 * 3600) continue;
            if (before > 0 && !sp.getBoolean("pre_" + id, false) && now >= ts - before * 60L - 90 && now < ts + 300) {
                long mins = Math.max(0, (ts - now + 30) / 60);
                show(c, CH_START, nid, "곧 시작 · " + H + " vs " + A, (mins > 0 ? mins + "분 뒤 시작" : "지금 시작") + (lg.length() > 0 ? " · " + lg : ""), fid);
                ed.putBoolean("pre_" + id, true);
            }
            if (now < ts - 180) continue;
            String[] s;
            try { s = status(g); } catch (Exception e) { continue; }
            if (s[0].equals("cancel")) { ed.putBoolean("end_" + id, true); continue; }
            if (!sp.contains("st_" + id) && now > ts + 600) { // 경기 중에 알림을 켰으면 지금 상태만 기억 (시작 알림 안 보냄)
                ed.putString("st_" + id, s[0] + "|" + s[1] + "|" + s[2]);
                if (s[0].equals("post")) ed.putBoolean("end_" + id, true);
                continue;
            }
            String prev = sp.getString("st_" + id, "pre||");
            String[] p = prev.split("\\|", -1);
            String pState = p.length > 0 ? p[0] : "pre", pH = p.length > 1 ? p[1] : "", pA = p.length > 2 ? p[2] : "";
            String score = H + " " + s[1] + " : " + s[2] + " " + A;
            boolean hoop = sport.equals("basketball");
            if (s[0].equals("in") && pState.equals("pre") && o.optBoolean("start", true))
                show(c, CH_LIVE, nid, "경기 시작 · " + H + " vs " + A, lg, fid);
            else if (s[0].equals("in") && !hoop && o.optBoolean("goal", true) && pState.equals("in") && !(s[1] + ":" + s[2]).equals(pH + ":" + pA) && s[1].length() > 0) {
                String who = "";
                try {
                    int dh = Integer.parseInt(s[1]) - Integer.parseInt(pH.length() > 0 ? pH : "0"), da = Integer.parseInt(s[2]) - Integer.parseInt(pA.length() > 0 ? pA : "0");
                    who = dh > 0 && da <= 0 ? H : da > 0 && dh <= 0 ? A : "";
                } catch (Exception ignored) {}
                String head = sport.equals("volleyball") ? "세트 획득" : sport.equals("baseball") ? "득점" : "골";
                show(c, CH_LIVE, nid, (who.length() > 0 ? who + " " : "") + head + "! " + score, s[3] + (lg.length() > 0 ? " · " + lg : ""), fid);
            }
            if (s[0].equals("post") && !pState.equals("post")) {
                if (o.optBoolean("end", true)) show(c, CH_LIVE, nid, "경기 종료 · " + score, lg, fid);
                ed.putBoolean("end_" + id, true);
            }
            ed.putString("st_" + id, s[0] + "|" + s[1] + "|" + s[2]);
        }
        ed.apply();
        reschedule(c);
    }
}
