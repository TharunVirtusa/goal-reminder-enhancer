package com.streakboard.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** Sets one daily alarm per reminder time. Each alarm re-arms itself for the next day when it fires. */
final class Scheduler {
    private Scheduler() {}

    static final String SUMMARY = "__summary";

    static int codeFor(String id, String time) { return (id + "@" + time).hashCode() & 0x7fffffff; }

    private static PendingIntent pi(Context c, int code, String id, String time, int flags) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.putExtra("id", id);
        i.putExtra("t", time);
        return PendingIntent.getBroadcast(c, code, i, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    static long nextTrigger(String hhmm) {
        int h = Integer.parseInt(hhmm.substring(0, 2));
        int m = Integer.parseInt(hhmm.substring(3, 5));
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, h);
        cal.set(Calendar.MINUTE, m);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 1000L) cal.add(Calendar.DAY_OF_YEAR, 1);
        return cal.getTimeInMillis();
    }

    static void arm(Context c, String id, String time) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        int code = codeFor(id, time);
        PendingIntent p = pi(c, code, id, time, PendingIntent.FLAG_UPDATE_CURRENT);
        long at = nextTrigger(time);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            } else {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            }
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        }
    }

    private static void cancel(Context c, AlarmManager am, int code) {
        PendingIntent p = pi(c, code, "", "", PendingIntent.FLAG_NO_CREATE);
        if (p != null) {
            am.cancel(p);
            p.cancel();
        }
    }

    static void scheduleAll(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        String old = Prefs.p(c).getString("codes", "");
        if (!old.isEmpty()) {
            for (String s : old.split(",")) {
                try { cancel(c, am, Integer.parseInt(s)); } catch (NumberFormatException ignored) { }
            }
        }
        StringBuilder codes = new StringBuilder();
        String json = Prefs.schedule(c);
        try {
            if (!json.isEmpty()) {
                JSONObject o = new JSONObject(json);
                JSONArray items = o.optJSONArray("items");
                if (items != null) {
                    for (int i = 0; i < items.length(); i++) {
                        JSONObject it = items.getJSONObject(i);
                        JSONArray ts = it.optJSONArray("times");
                        if (ts == null) continue;
                        for (int j = 0; j < ts.length(); j++) {
                            String t = ts.getString(j);
                            if (!t.matches("\\d\\d:\\d\\d")) continue;
                            arm(c, it.getString("id"), t);
                            if (codes.length() > 0) codes.append(',');
                            codes.append(codeFor(it.getString("id"), t));
                        }
                    }
                }
                String sum = o.optString("summary", "");
                if (sum.matches("\\d\\d:\\d\\d")) {
                    arm(c, SUMMARY, sum);
                    if (codes.length() > 0) codes.append(',');
                    codes.append(codeFor(SUMMARY, sum));
                }
            }
        } catch (Exception ignored) {
            // a malformed schedule simply schedules nothing
        }
        Prefs.p(c).edit().putString("codes", codes.toString()).apply();
    }
}
