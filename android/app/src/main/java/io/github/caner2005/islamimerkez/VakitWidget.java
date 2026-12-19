package io.github.caner2005.islamimerkez;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ana ekran widget'ı: sıradaki namaz vakti (geri sayım), bugünün vakitleri ve günün ayeti.
 * Veriler uygulama açıldığında 30 günlük olarak yazılır; uygulama kapalıyken de çalışır.
 */
public class VakitWidget extends AppWidgetProvider {
    static final String PREFS = "idm_widget";
    static final String GUNCELLE = "io.github.caner2005.islamimerkez.WIDGET_GUNCELLE";
    static final String[] ADLAR = {"İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"};
    static final int[] SUTUN = {R.id.s0, R.id.s1, R.id.s2, R.id.s3, R.id.s4, R.id.s5};
    static final int[] AD = {R.id.a0, R.id.a1, R.id.a2, R.id.a3, R.id.a4, R.id.a5};
    static final int[] SAAT = {R.id.v0, R.id.v1, R.id.v2, R.id.v3, R.id.v4, R.id.v5};
    static final int ALTIN = Color.parseColor("#E2C071");
    static final int BEYAZ = Color.parseColor("#F1F7F3");
    static final int SOLUK = Color.parseColor("#9FBCAE");

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        ciz(c, m, ids);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        String a = i.getAction();
        if (GUNCELLE.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a)) {
            hepsiniGuncelle(c);
        }
    }

    static void hepsiniGuncelle(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, VakitWidget.class));
        if (ids != null && ids.length > 0) ciz(c, m, ids);
    }

    static String saat(long t) {
        return new SimpleDateFormat("HH:mm", Locale.US).format(new Date(t));
    }

    static void ciz(Context c, AppWidgetManager m, int[] ids) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.vakit_widget);
        Intent ac = new Intent(c, MainActivity.class);
        ac.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.kok, PendingIntent.getActivity(c, 0, ac, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        long simdi = System.currentTimeMillis();
        long sonraki = 0;
        try {
            String ham = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("veri", null);
            if (ham == null) throw new Exception("veri yok");
            JSONObject veri = new JSONObject(ham);
            JSONArray gunler = veri.getJSONArray("gunler");
            String bugun = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(simdi));
            int gi = -1;
            for (int i = 0; i < gunler.length(); i++) if (bugun.equals(gunler.getJSONObject(i).getString("g"))) { gi = i; break; }
            if (gi < 0) throw new Exception("güncel veri yok");
            JSONObject gun = gunler.getJSONObject(gi);
            JSONArray vk = gun.getJSONArray("v");
            // sıradaki vakit: bugün ya da yarın
            int hi = -1;
            long hedef = 0;
            for (int i = 0; i < vk.length(); i++) if (vk.getLong(i) > simdi) { hi = i; hedef = vk.getLong(i); break; }
            String hedefAd;
            if (hi < 0) {
                if (gi + 1 >= gunler.length()) throw new Exception("güncel veri yok");
                hedef = gunler.getJSONObject(gi + 1).getJSONArray("v").getLong(0);
                hedefAd = ADLAR[0];
            } else hedefAd = ADLAR[hi];
            v.setTextViewText(R.id.baslik, (hedefAd.equals("Güneş") ? "Güneşin doğuşuna" : hedefAd + " vaktine") + " kalan");
            v.setChronometer(R.id.sayac, SystemClock.elapsedRealtime() + (hedef - simdi), null, true);
            v.setChronometerCountDown(R.id.sayac, true);
            v.setTextViewText(R.id.hedefSaat, hedefAd + " " + saat(hedef));
            v.setTextViewText(R.id.konum, veri.optString("konum", ""));
            for (int i = 0; i < 6; i++) {
                v.setTextViewText(AD[i], ADLAR[i]);
                v.setTextViewText(SAAT[i], saat(vk.getLong(i)));
                boolean secili = i == hi;
                v.setInt(SUTUN[i], "setBackgroundResource", secili ? R.drawable.widget_secili : 0);
                v.setTextColor(AD[i], secili ? ALTIN : SOLUK);
                v.setTextColor(SAAT[i], secili ? ALTIN : BEYAZ);
            }
            v.setTextViewText(R.id.ayetBaslik, "Günün Ayeti · " + gun.optString("ref", ""));
            v.setTextViewText(R.id.ayet, gun.optString("ayet", ""));
            v.setViewVisibility(R.id.vakitler, View.VISIBLE);
            v.setViewVisibility(R.id.sayac, View.VISIBLE);
            sonraki = hedef + 1000;
        } catch (Exception e) {
            v.setTextViewText(R.id.baslik, "İslami Dijital Merkez");
            v.setViewVisibility(R.id.sayac, View.GONE);
            v.setViewVisibility(R.id.vakitler, View.GONE);
            v.setTextViewText(R.id.hedefSaat, "");
            v.setTextViewText(R.id.konum, "");
            v.setTextViewText(R.id.ayetBaslik, "Namaz vakitleri");
            v.setTextViewText(R.id.ayet, "Vakitleri görmek için uygulamayı bir kez açın. Dokunarak açabilirsiniz.");
        }
        m.updateAppWidget(ids, v);
        // bir sonraki vakitte ve gece yarısında kendini yenile
        Calendar gece = Calendar.getInstance();
        gece.add(Calendar.DAY_OF_MONTH, 1);
        gece.set(Calendar.HOUR_OF_DAY, 0);
        gece.set(Calendar.MINUTE, 0);
        gece.set(Calendar.SECOND, 5);
        long t = sonraki > 0 ? Math.min(sonraki, gece.getTimeInMillis()) : gece.getTimeInMillis();
        planla(c, t);
    }

    static void planla(Context c, long t) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, VakitWidget.class).setAction(GUNCELLE);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7001, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.set(AlarmManager.RTC, t, pi);
            else am.setExact(AlarmManager.RTC, t, pi);
        } catch (SecurityException e) {
            am.set(AlarmManager.RTC, t, pi);
        }
    }

    @Override
    public void onDisabled(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Intent i = new Intent(c, VakitWidget.class).setAction(GUNCELLE);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7001, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_NO_CREATE);
        if (am != null && pi != null) am.cancel(pi);
    }
}
