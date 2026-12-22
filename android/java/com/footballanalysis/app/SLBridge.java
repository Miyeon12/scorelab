package com.footballanalysis.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;

/** 웹 앱에서 window.SLNative 로 부르는 알림 기능 */
public class SLBridge {
    private final Activity act;

    public SLBridge(Activity a) { act = a; }

    @JavascriptInterface public int version() { return 2; }

    @JavascriptInterface public boolean allowed() { return SLNotify.allowed(act); }

    @JavascriptInterface public void request() {
        act.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (Build.VERSION.SDK_INT >= 33 && act.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0
                        && !act.getSharedPreferences(SLNotify.PREF, 0).getBoolean("asked", false)) {
                    act.getSharedPreferences(SLNotify.PREF, 0).edit().putBoolean("asked", true).apply();
                    act.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77);
                } else if (!SLNotify.allowed(act)) settings();
            }
        });
    }

    @JavascriptInterface public void settings() {
        Intent i;
        if (Build.VERSION.SDK_INT >= 26) i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, act.getPackageName());
        else i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + act.getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { act.startActivity(i); } catch (Exception ignored) {}
    }

    /** watch: [{id, fid, ts, h, a, lg, sp, url, poll}], opts: {on, start, goal, end, before} */
    @JavascriptInterface public void setWatch(String watch, String opts) {
        try { new JSONArray(watch); } catch (Exception e) { return; }
        act.getSharedPreferences(SLNotify.PREF, 0).edit().putString("watch", watch).putString("opts", opts == null ? "{}" : opts).apply();
        SLNotify.channels(act);
        SLNotify.reschedule(act);
    }

    @JavascriptInterface public void test() {
        SLNotify.show(act, SLNotify.CH_LIVE, 999, "스코어랩 알림 테스트", "이렇게 득점·경기 시작·종료 알림이 와요.", null);
    }

    /** 알림을 눌러서 열렸으면 그 경기 id (한 번만) */
    @JavascriptInterface public String launch() {
        Intent i = act.getIntent();
        if (i == null) return "";
        String f = i.getStringExtra("fid");
        i.removeExtra("fid");
        return f == null ? "" : f;
    }
}
