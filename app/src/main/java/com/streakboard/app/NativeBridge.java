package com.streakboard.app;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

/** Exposed to the web app as window.StreakNative. */
public class NativeBridge {
    private final Activity activity;
    private final Context app;

    NativeBridge(Activity activity) {
        this.activity = activity;
        this.app = activity.getApplicationContext();
    }

    @JavascriptInterface
    public void setSchedule(String json) {
        if (json == null || json.equals(Prefs.schedule(app))) return;
        Prefs.saveSchedule(app, json);
        Scheduler.scheduleAll(app);
    }

    @JavascriptInterface
    public void sync(String json) {
        if (json != null) Prefs.saveSync(app, json);
    }

    @JavascriptInterface
    public boolean shortsOn() {
        String en = android.provider.Settings.Secure.getString(app.getContentResolver(), android.provider.Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        return en != null && en.contains(app.getPackageName() + "/" + ShortsBlocker.class.getName());
    }

    @JavascriptInterface
    public String shortsIds() { return Prefs.p(app).getString("ytIds", ""); }

    @JavascriptInterface
    public void shortsSetup() {
        app.startActivity(new android.content.Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    @JavascriptInterface
    public boolean canNotify() { return Notifier.allowed(app); }

    @JavascriptInterface
    public boolean isDark() {
        int m = app.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return m == Configuration.UI_MODE_NIGHT_YES;
    }

    @JavascriptInterface
    public void requestPermission() {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (Build.VERSION.SDK_INT >= 33) {
                    activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
                } else {
                    openSettings();
                }
            }
        });
    }

    void openSettings() {
        Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
        i.putExtra(Settings.EXTRA_APP_PACKAGE, app.getPackageName());
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        activity.startActivity(i);
    }

    @JavascriptInterface
    public void duoSetUser(String user) {
        DuoCheck.setUser(app, user);
        DuoJob.schedule(app);
    }

    /** Looks at Duolingo on a background thread, then tells the web app to read the result. */
    @JavascriptInterface
    public void duoRefresh() {
        new Thread(new Runnable() {
            @Override
            public void run() {
                DuoCheck.refresh(app);
                if (activity instanceof MainActivity) ((MainActivity) activity).runJs("self.onDuoNative && self.onDuoNative()");
            }
        }).start();
    }

    @JavascriptInterface
    public String duoData() { return DuoCheck.data(app); }

    @JavascriptInterface
    public void test() {
        Notifier.post(app, 9999, "Streak board", "Reminders are working.");
    }
}
