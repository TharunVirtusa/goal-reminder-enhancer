# Streak board, Android app

Same app as the web version, wrapped as a real Android app so it can send reminder notifications.

## Get the APK without Android Studio (about 10 minutes, free)
1. Create a free GitHub account and a new empty repository.
2. Upload everything in this folder to it (keep the folder structure, including `.github/workflows`).
3. Open the **Actions** tab. The "Build APK" workflow starts by itself (or choose it and press Run workflow).
4. When it shows a green tick, open the run and download the **streak-board-apk** file, unzip it, and open `app-debug.apk` on your phone.
5. Allow "Install unknown apps" for your browser or Files app when asked.

If the run fails, open it and copy the red error lines to Claude; it will fix them.

## Build with Android Studio instead
Open this folder in Android Studio and press Run. It uses Android Gradle Plugin 8.5.2 and compileSdk 34.

## First run
1. Allow notifications when asked.
2. Settings > Lichess: enter your username and tap Save and verify.
3. Settings > Reminders: adjust times, then tap "Send a test notification".

## How reminders work
- Every reminder time is a daily alarm on your phone, handled by the app itself (not the Clock app).
- When it fires, the app skips the notification if that practice is already done.
- For Lichess it asks Lichess directly, even if the app is closed, so chess reminders stop the moment your 5 wins are confirmed.
- Timers, counters and cube solves are known to the app once you do them, so their reminders stop too.
- A daily streak check at the time you choose lists what is still unfinished.
- Alarms are re-armed after a reboot or an app update.
- Android may delay a reminder by a few minutes on some phones. If reminders arrive late, set Battery to "Unrestricted" for this app.

## Updating without losing data

Every build is signed with the same key (`app/streakboard.jks`), so a new APK installs over the old one and keeps all streaks. Keep that file in the repo. The first build made with this key cannot install over an older APK that was signed with a different key: copy a backup from Settings, uninstall, install, restore.

## Graded GATE questions

`tools/build_bank.py` cuts each question out of the official paper PDFs as an image and joins it to the official answer key. `tools/subject_tags.py` holds the subject of each question. To add a year, add its paper and key to `PAPERS`, add its tags, and run the script.
