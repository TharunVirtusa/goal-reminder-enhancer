package com.streakboard.app;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** Small store shared by the web view bridge and the background reminder code. */
final class Prefs {
    private Prefs() {}

    static SharedPreferences p(Context c) {
        return c.getSharedPreferences("streakboard", Context.MODE_PRIVATE);
    }

    static String todayKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    static String schedule(Context c) { return p(c).getString("schedule", ""); }
    static void saveSchedule(Context c, String json) { p(c).edit().putString("schedule", json).apply(); }
    static void saveSync(Context c, String json) { p(c).edit().putString("sync", json).apply(); }

    static JSONObject syncJson(Context c) { return sync(c); }

    private static JSONObject sync(Context c) {
        try { return new JSONObject(p(c).getString("sync", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    /** Practices the app reported as done, valid only for the day it reported them. */
    static Set<String> doneToday(Context c) {
        Set<String> out = new HashSet<>();
        JSONObject s = sync(c);
        if (!todayKey().equals(s.optString("today"))) return out;
        JSONArray a = s.optJSONArray("done");
        if (a != null) for (int i = 0; i < a.length(); i++) out.add(a.optString(i));
        return out;
    }

    static String lichessUser(Context c) { return sync(c).optString("lichess", ""); }

    static boolean lichessDoneToday(Context c) { return todayKey().equals(p(c).getString("lichessDoneDay", "")); }
    static void markLichessDone(Context c) { p(c).edit().putString("lichessDoneDay", todayKey()).apply(); }
}
