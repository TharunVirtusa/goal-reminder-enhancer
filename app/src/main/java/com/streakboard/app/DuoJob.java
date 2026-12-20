package com.streakboard.app;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/** Looks at Duolingo about every 15 minutes in the background, so a day of study is not missed. */
public class DuoJob extends JobService {
    private static final int ID = 4107;

    @Override
    public boolean onStartJob(final JobParameters params) {
        final Context app = getApplicationContext();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    DuoCheck.refresh(app);
                } catch (Throwable ignored) {
                    // a background job must never crash
                } finally {
                    jobFinished(params, false);
                }
            }
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) { return false; }

    static void schedule(Context c) {
        try {
            JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            if (DuoCheck.user(c).isEmpty()) { js.cancel(ID); return; }
            for (JobInfo j : js.getAllPendingJobs()) if (j.getId() == ID) return;
            JobInfo info = new JobInfo.Builder(ID, new ComponentName(c, DuoJob.class))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPeriodic(15 * 60 * 1000L)
                    .setPersisted(true)
                    .build();
            js.schedule(info);
        } catch (Throwable ignored) {
            // scheduling is best effort
        }
    }
}
