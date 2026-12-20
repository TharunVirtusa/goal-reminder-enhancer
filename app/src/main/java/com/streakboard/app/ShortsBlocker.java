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
        boolean shorts = false;
        try { shorts = hasShorts(root, 0); } catch (Exception ignored) {}
        root.recycle();
        if (!shorts) return;
        last = now;
        performGlobalAction(GLOBAL_ACTION_BACK);
        Intent i = new Intent(this, BlockActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        startActivity(i);
    }

    /** The Shorts player uses view ids that contain "reel" (reel_player_page_container, reel_recycler...). */
    private boolean hasShorts(AccessibilityNodeInfo n, int depth) {
        if (n == null || depth > 14) return false;
        String id = n.getViewIdResourceName();
        if (id != null && (id.contains(":id/reel_") || id.contains(":id/shorts_"))) return true;
        for (int i = 0; i < n.getChildCount(); i++) {
            AccessibilityNodeInfo c = n.getChild(i);
            if (c == null) continue;
            boolean f = hasShorts(c, depth + 1);
            c.recycle();
            if (f) return true;
        }
        return false;
    }

    @Override public void onInterrupt() {}
}
