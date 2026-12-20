package com.streakboard.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

/** Shown instead of YouTube Shorts: every goal, what is done today and what is still open. */
public class BlockActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        int pad = (int) (20 * getResources().getDisplayMetrics().density);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(pad, pad * 2, pad, pad);
        col.setBackgroundColor(Color.parseColor("#14161C"));
        col.addView(text("Shorts are blocked", 26, "#FFFFFF", true));
        col.addView(text("Your goals are waiting. Pick one and start.", 15, "#AAB0BD", false));
        JSONObject s = Prefs.syncJson(this);
        boolean fresh = Prefs.todayKey().equals(s.optString("today"));
        JSONArray lines = s.optJSONArray("lines");
        if (fresh && lines != null) for (int i = 0; i < lines.length(); i++) col.addView(text(lines.optString(i), 15, "#FFB36B", false, 14));
        JSONArray g = s.optJSONArray("goals");
        int open = 0;
        if (g != null) for (int i = 0; i < g.length(); i++) {
            JSONObject o = g.optJSONObject(i);
            boolean done = fresh && o.optBoolean("d");
            if (!done) open++;
            col.addView(text((done ? "✓  " : "○  ") + o.optString("n"), 17, done ? "#6FD38B" : "#FFFFFF", false, 12));
        }
        col.addView(text(fresh ? (open == 0 ? "Everything is done today. Nice." : open + " still to do today.") : "Open Skill Reminder to refresh your goals.", 14, "#AAB0BD", false, 18));
        Button go = new Button(this);
        go.setText("Open Skill Reminder");
        go.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { startActivity(new Intent(BlockActivity.this, MainActivity.class)); finish(); } });
        Button home = new Button(this);
        home.setText("Go to home screen");
        home.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { goHome(); } });
        col.addView(go); col.addView(home);
        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(Color.parseColor("#14161C"));
        sv.addView(col);
        setContentView(sv);
    }

    private TextView text(String t, int sp, String color, boolean bold) { return text(t, sp, color, bold, 6); }

    private TextView text(String t, int sp, String color, boolean bold, int topDp) {
        TextView v = new TextView(this);
        v.setText(t); v.setTextSize(sp); v.setTextColor(Color.parseColor(color)); v.setGravity(Gravity.START);
        if (bold) v.setTypeface(null, android.graphics.Typeface.BOLD);
        v.setPadding(0, (int) (topDp * getResources().getDisplayMetrics().density), 0, 0);
        return v;
    }

    private void goHome() {
        startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        finish();
    }

    @Override public void onBackPressed() { goHome(); }
}
