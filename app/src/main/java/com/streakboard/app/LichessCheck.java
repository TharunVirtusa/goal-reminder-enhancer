package com.streakboard.app;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.Calendar;
import java.util.Locale;

/**
 * Counts today's rated standard-chess wins for a Lichess user, per speed.
 * Same rule as the web app: 2 bullet, 1 blitz, 1 rapid, 1 classical.
 */
final class LichessCheck {
    private LichessCheck() {}

    /** @return {bullet, blitz, rapid, classical} */
    static int[] todayWins(String user) throws Exception {
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        long since = cal.getTimeInMillis();
        long until = System.currentTimeMillis() + 60000L;

        String u = "https://lichess.org/api/games/user/" + URLEncoder.encode(user, "UTF-8")
                + "?since=" + since + "&until=" + until
                + "&rated=true&perfType=bullet,blitz,rapid,classical"
                + "&moves=false&tags=false&clocks=false&evals=false&opening=false&max=1000";
        HttpURLConnection con = (HttpURLConnection) new URL(u).openConnection();
        con.setRequestProperty("Accept", "application/x-ndjson");
        con.setRequestProperty("User-Agent", "StreakBoard/1.0");
        con.setConnectTimeout(15000);
        con.setReadTimeout(20000);
        int code = con.getResponseCode();
        if (code != 200) { con.disconnect(); throw new Exception("Lichess answered " + code); }

        int[] n = new int[4];
        String me = user.toLowerCase(Locale.ROOT);
        BufferedReader r = new BufferedReader(new InputStreamReader(con.getInputStream(), "UTF-8"));
        try {
            String line;
            while ((line = r.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty()) continue;
                JSONObject g = new JSONObject(line);
                if (!g.optBoolean("rated", false)) continue;
                if (!"standard".equals(g.optString("variant"))) continue;
                long at = g.optLong("lastMoveAt", g.optLong("createdAt", 0));
                if (at < since) continue;
                String w = g.optString("winner", "");
                if (!w.equals("white") && !w.equals("black")) continue;
                JSONObject pl = g.optJSONObject("players");
                JSONObject side = pl == null ? null : pl.optJSONObject(w);
                JSONObject usr = side == null ? null : side.optJSONObject("user");
                if (usr == null) continue;
                String id = usr.optString("id", "").toLowerCase(Locale.ROOT);
                String name = usr.optString("name", "").toLowerCase(Locale.ROOT);
                if (!id.equals(me) && !name.equals(me)) continue;
                String sp = g.optString("speed", "");
                if (sp.equals("bullet")) n[0]++;
                else if (sp.equals("blitz")) n[1]++;
                else if (sp.equals("rapid")) n[2]++;
                else if (sp.equals("classical")) n[3]++;
            }
        } finally {
            r.close();
            con.disconnect();
        }
        return n;
    }

    static boolean done(int[] n) { return n[0] >= 2 && n[1] >= 1 && n[2] >= 1 && n[3] >= 1; }

    static String progress(int[] n) {
        return "Bullet " + Math.min(n[0], 2) + "/2 · Blitz " + Math.min(n[1], 1) + "/1 · Rapid "
                + Math.min(n[2], 1) + "/1 · Classical " + Math.min(n[3], 1) + "/1";
    }
}
