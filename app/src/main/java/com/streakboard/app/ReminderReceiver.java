package com.streakboard.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Set;
import java.util.TimeZone;

/**
 * Fires at each reminder time. It always arms tomorrow's alarm first, then posts a
 * notification only if the practice is not done. For Lichess it asks Lichess itself.
 */
public class ReminderReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        final String id = intent.getStringExtra("id");
        final String time = intent.getStringExtra("t");
        final Context app = context.getApplicationContext();
        final PendingResult pr = goAsync();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    if (id != null && time != null) {
                        Scheduler.arm(app, id, time);
                        handle(app, id);
                    }
                } catch (Throwable ignored) {
                    // never crash a background receiver
                } finally {
                    pr.finish();
                }
            }
        }).start();
    }

    private static boolean lichessDone(Context c, int[] progress) {
        if (Prefs.lichessDoneToday(c)) return true;
        String user = Prefs.lichessUser(c);
        if (user.isEmpty()) return false;
        try {
            int[] n = LichessCheck.todayWins(user);
            System.arraycopy(n, 0, progress, 0, 4);
            if (LichessCheck.done(n)) {
                Prefs.markLichessDone(c);
                return true;
            }
        } catch (Exception ignored) {
            // offline: fall through and remind
        }
        return false;
    }

    /** One new thing to learn, a different one each day, taken from the list the web app sent. */
    private static String tip(JSONObject it) {
        JSONArray tips = it.optJSONArray("tips");
        if (tips == null || tips.length() == 0) return "";
        long now = System.currentTimeMillis();
        long day = (now + TimeZone.getDefault().getOffset(now)) / 86400000L;
        long from = it.optLong("aligned", 0);
        if (from > 0) { // a plan: one entry per day starting on a known day
            long i = day - from;
            return i >= 0 && i < tips.length() ? tips.optString((int) i, "") : "";
        }
        return tips.optString((int) (day % tips.length()), "");
    }

    private static boolean duoDone(Context c, JSONObject it) {
        if (DuoCheck.user(c).isEmpty()) return false;
        DuoCheck.refresh(c);
        return DuoCheck.doneToday(c, it.optString("lang"));
    }

    private static void handle(Context c, String id) throws Exception {
        JSONObject sched = new JSONObject(Prefs.schedule(c));
        Set<String> done = Prefs.doneToday(c);

        if (Scheduler.SUMMARY.equals(id)) {
            JSONArray all = sched.optJSONArray("all");
            if (all == null) return;
            if (!DuoCheck.user(c).isEmpty()) DuoCheck.refresh(c);
            StringBuilder names = new StringBuilder();
            int left = 0;
            for (int i = 0; i < all.length(); i++) {
                JSONObject it = all.getJSONObject(i);
                String pid = it.optString("id");
                if (done.contains(pid)) continue;
                if ("lichess".equals(it.optString("kind")) && lichessDone(c, new int[4])) continue;
                if ("duolingo".equals(it.optString("kind")) && DuoCheck.doneToday(c, it.optString("lang"))) continue;
                left++;
                if (left <= 5) {
                    if (names.length() > 0) names.append(", ");
                    names.append(it.optString("name"));
                }
            }
            if (left == 0) return;
            if (left > 5) names.append(" and ").append(left - 5).append(" more");
            Notifier.post(c, Scheduler.codeFor(Scheduler.SUMMARY, "x"), "Streak check: " + left + " left today",
                    names + ". Unfinished practices reset at midnight.");
            return;
        }

        JSONArray items = sched.optJSONArray("items");
        if (items == null) return;
        for (int i = 0; i < items.length(); i++) {
            JSONObject it = items.getJSONObject(i);
            if (!id.equals(it.optString("id"))) continue;
            if (done.contains(id)) return;
            String text = it.optString("line", "Time to practise");
            if ("lichess".equals(it.optString("kind"))) {
                int[] n = new int[4];
                if (lichessDone(c, n)) return;
                if (n[0] + n[1] + n[2] + n[3] > 0 || !Prefs.lichessUser(c).isEmpty()) text = LichessCheck.progress(n);
            }
            if ("duolingo".equals(it.optString("kind")) && duoDone(c, it)) return;
            String t = tip(it);
            if (!t.isEmpty()) text = text + "\n" + t;
            Notifier.post(c, Scheduler.codeFor(id, "n"), it.optString("name", "Practice"), text);
            return;
        }
    }
}
