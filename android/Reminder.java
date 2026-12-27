package com.filemon.nibble;

import android.app.*;
import android.content.*;
import java.util.Calendar;

/** Notifikasi harian "catat jajan". Juga menjadwalkan ulang setelah HP restart. */
public class Reminder extends BroadcastReceiver {
    private static final int IMMUTABLE = 0x04000000; // PendingIntent.FLAG_IMMUTABLE

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminder", Context.MODE_PRIVATE); }

    static void save(Context c, int hour, int minute) { prefs(c).edit().putInt("h", hour).putInt("m", minute).apply(); }

    static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Reminder.class).setAction("remind"), IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static void schedule(Context c) {
        SharedPreferences p = prefs(c);
        if (!p.contains("h")) return;
        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, p.getInt("h", 20));
        next.set(Calendar.MINUTE, p.getInt("m", 0));
        next.set(Calendar.SECOND, 0);
        if (next.getTimeInMillis() <= System.currentTimeMillis()) next.add(Calendar.DAY_OF_MONTH, 1);
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE))
            .setInexactRepeating(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), AlarmManager.INTERVAL_DAY, alarm(c));
    }

    static void cancel(Context c) {
        prefs(c).edit().clear().apply();
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(alarm(c));
    }

    @Override public void onReceive(Context c, Intent intent) {
        if (!"remind".equals(intent.getAction())) { schedule(c); return; }
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b = new Notification.Builder(c);
        if (android.os.Build.VERSION.SDK_INT >= 26) {
            // NotificationChannel belum ada di android.jar API 23, jadi dipanggil lewat reflection.
            try {
                Class<?> channel = Class.forName("android.app.NotificationChannel");
                Object ch = channel.getConstructor(String.class, CharSequence.class, int.class).newInstance("daily", "Pengingat harian", 3);
                NotificationManager.class.getMethod("createNotificationChannel", channel).invoke(nm, ch);
                Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "daily");
            } catch (Exception e) { return; }
        }
        PendingIntent open = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class), IMMUTABLE);
        nm.notify(1, b.setSmallIcon(android.R.drawable.star_on)
            .setContentTitle("Hamstermu nungguin")
            .setContentText("Udah catat jajan hari ini?")
            .setContentIntent(open).setAutoCancel(true).build());
    }
}
