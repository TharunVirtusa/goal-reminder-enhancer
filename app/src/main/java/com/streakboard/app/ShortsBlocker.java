package com.streakboard.app;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;

/** Watches the YouTube app. When the Shorts player is on screen it goes back and shows the goals screen. */
public class ShortsBlocker extends AccessibilityService {
    private long last = 0;

    @Override
    public void onAccessibilityEvent(AccessibilityEvent ev) {
        if (ev == null || ev.getPackageName() == null || !"com.google.android.youtube".contentEquals(ev.getPackageName())) return;
        long now = System.currentTimeMillis();
        if (now - last < 2500) return;
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return;
        if (root.getPackageName() == null || !"com.google.android.youtube".contentEquals(root.getPackageName())) { root.recycle(); return; }
        boolean shorts = false;
        try { shorts = hasShorts(root, 0); } catch (Exception ignored) {}
        root.recycle();
        if (!shorts) return;
        last = now;
        performGlobalAction(GLOBAL_ACTION_BACK);
        Intent i = new Intent(this, BlockActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        startActivity(i);
    }

    private final java.util.TreeSet<String> seen = new java.util.TreeSet<>();
    private boolean selectedTab;

    /** True when the Shorts player is on screen: a reel/shorts view id (not the home-feed shelf), or the selected "Shorts" tab. */
    private boolean hasShorts(AccessibilityNodeInfo n, int depth) {
        selectedTab = false;
        boolean f = scan(n, depth);
        if (!seen.isEmpty()) Prefs.p(this).edit().putString("ytIds", android.text.TextUtils.join("\n", seen)).apply();
        return f || selectedTab;
    }

    private boolean scan(AccessibilityNodeInfo n, int depth) {
        if (n == null || depth > 20) return false;
        String id = n.getViewIdResourceName();
        boolean hit = false;
        if (id != null) {
            String l = id.toLowerCase(java.util.Locale.ROOT), s = l.substring(l.indexOf('/') + 1);
            if (!l.startsWith("com.google.android.youtube:")) return false;
            if ((s.contains("reel") || s.contains("shorts")) && seen.size() < 60) seen.add(s);
            if ((s.startsWith("reel_") || s.contains("_reel") || s.startsWith("shorts_") || s.contains("shorts_player")) && !s.contains("shelf") && !s.contains("thumbnail") && !s.contains("button")) hit = true;
        }
        CharSequence cd = n.getContentDescription();
        if (n.isSelected() && cd != null && cd.toString().toLowerCase(java.util.Locale.ROOT).startsWith("shorts")) selectedTab = true;
        if (hit) return true;
        for (int i = 0; i < n.getChildCount(); i++) {
            AccessibilityNodeInfo c = n.getChild(i);
            if (c == null) continue;
            boolean f = scan(c, depth + 1);
            c.recycle();
            if (f) return true;
        }
        return false;
    }

    @Override public void onInterrupt() {}
}
