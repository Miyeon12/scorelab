package com.footballanalysis.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** 알람·재부팅·앱 업데이트 때 깨어나서 관심 경기를 확인 */
public class SLReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(final Context ctx, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (!SLNotify.TICK.equals(a)) { SLNotify.reschedule(ctx); return; }
        final PendingResult pr = goAsync();
        final Context app = ctx.getApplicationContext();
        new Thread(new Runnable() {
            @Override public void run() {
                try { SLNotify.tick(app); } catch (Throwable t) { SLNotify.reschedule(app); } finally { pr.finish(); }
            }
        }).start();
    }
}
