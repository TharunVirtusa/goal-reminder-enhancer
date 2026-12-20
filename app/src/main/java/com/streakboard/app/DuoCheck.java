package com.streakboard.app;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.Locale;

/**
 * Reads the public Duolingo profile (users?username=) and adds up XP for every language course.
 * Duolingo gives only totals, so a day counts for a language when its total went up since the last look.
 * Chess, Math, Music and every other course are ignored. All data stays on the phone.
 */
final class DuoCheck {
    private DuoCheck() {}

    /** Duolingo lists these as courses too. They are not languages and never count. */
    private static boolean notALanguage(String code) { return code.isEmpty() || code.equals("chess") || code.equals("math") || code.equals("music"); }
    private static final Object LOCK = new Object();

    static void setUser(Context c, String user) {
        String u = user == null ? "" : user.trim();
        if (u.equals(Prefs.p(c).getString("duoUser", ""))) return;
        Prefs.p(c).edit().putString("duoUser", u).remove("duo").remove("duoErr").apply(); // new account, new baseline
    }

    static String user(Context c) { return Prefs.p(c).getString("duoUser", ""); }

    /** JSON for the web app: {days:{ko:[dates]}, xp:{ko:{date:gained}}, since, err}. */
    static String data(Context c) {
        try {
            JSONObject s = new JSONObject(Prefs.p(c).getString("duo", "{}"));
            JSONObject out = new JSONObject();
            out.put("days", s.optJSONObject("days") == null ? new JSONObject() : s.optJSONObject("days"));
            out.put("xp", s.optJSONObject("gain") == null ? new JSONObject() : s.optJSONObject("gain"));
            out.put("since", s.optString("since", ""));
            String err = Prefs.p(c).getString("duoErr", "");
            if (!err.isEmpty()) out.put("err", err);
            return out.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    static boolean doneToday(Context c, String lang) {
        try {
            JSONObject days = new JSONObject(Prefs.p(c).getString("duo", "{}")).optJSONObject("days");
            JSONArray a = days == null ? null : days.optJSONArray(lang);
            String t = Prefs.todayKey();
            if (a != null) for (int i = 0; i < a.length(); i++) if (t.equals(a.optString(i))) return true;
        } catch (Exception ignored) { }
        return false;
    }

    /** Looks at Duolingo once. Returns "" on success, otherwise a short message for the person. */
    static String refresh(Context c) {
        synchronized (LOCK) {
            String user = user(c);
            if (user.isEmpty()) return "Enter your Duolingo username first.";
            String err = "";
            try {
                JSONObject xp = fetchXp(user);
                JSONObject store = new JSONObject(Prefs.p(c).getString("duo", "{}"));
                String today = Prefs.todayKey();
                JSONObject prev = store.optJSONObject("xp");
                JSONObject days = store.optJSONObject("days");
                JSONObject gain = store.optJSONObject("gain");
                if (days == null) days = new JSONObject();
                if (gain == null) gain = new JSONObject();
                if (store.optString("since", "").isEmpty()) store.put("since", today);
                if (prev != null) {
                    java.util.Iterator<String> it = xp.keys();
                    while (it.hasNext()) {
                        String l = it.next();
                        long d = xp.optLong(l) - prev.optLong(l, 0);
                        if (d <= 0) continue;
                        JSONArray a = days.optJSONArray(l);
                        if (a == null) { a = new JSONArray(); days.put(l, a); }
                        boolean has = false;
                        for (int i = 0; i < a.length(); i++) if (today.equals(a.optString(i))) has = true;
                        if (!has) a.put(today);
                        JSONObject g = gain.optJSONObject(l);
                        if (g == null) { g = new JSONObject(); gain.put(l, g); }
                        g.put(today, g.optLong(today, 0) + d);
                    }
                }
                store.put("xp", xp);
                store.put("days", days);
                store.put("gain", gain);
                store.put("at", System.currentTimeMillis());
                Prefs.p(c).edit().putString("duo", store.toString()).putString("duoErr", "").apply();
            } catch (Exception e) {
                err = e.getMessage() == null ? "Could not reach Duolingo." : e.getMessage();
                Prefs.p(c).edit().putString("duoErr", err).apply();
            }
            return err;
        }
    }

    private static JSONObject fetchXp(String user) throws Exception {
        String u = "https://www.duolingo.com/2017-06-30/users?username=" + URLEncoder.encode(user, "UTF-8");
        HttpURLConnection con = (HttpURLConnection) new URL(u).openConnection();
        con.setRequestProperty("Accept", "application/json");
        con.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) StreakBoard/1.0");
        con.setConnectTimeout(15000);
        con.setReadTimeout(20000);
        int code = con.getResponseCode();
        if (code != 200) { con.disconnect(); throw new Exception("Duolingo answered " + code); }
        StringBuilder sb = new StringBuilder();
        BufferedReader r = new BufferedReader(new InputStreamReader(con.getInputStream(), "UTF-8"));
        try {
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
        } finally {
            r.close();
            con.disconnect();
        }
        JSONArray users = new JSONObject(sb.toString()).optJSONArray("users");
        if (users == null || users.length() == 0) throw new Exception("No Duolingo user named " + user);
        JSONArray courses = users.getJSONObject(0).optJSONArray("courses");
        JSONObject xp = new JSONObject();
        if (courses != null) {
            for (int i = 0; i < courses.length(); i++) {
                JSONObject co = courses.getJSONObject(i);
                String lang = co.optString("learningLanguage", "").toLowerCase(Locale.ROOT);
                if (notALanguage(lang)) continue;
                xp.put(lang, xp.optLong(lang) + co.optLong("xp", 0)); // every language is recorded, so one added later already has a baseline
            }
        }
        return xp;
    }
}
