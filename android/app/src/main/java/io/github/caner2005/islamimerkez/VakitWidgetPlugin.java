package io.github.caner2005.islamimerkez;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Web tarafının hesapladığı vakitleri ve günün ayetini ana ekran widget'ına aktarır. */
@CapacitorPlugin(name = "VakitWidget")
public class VakitWidgetPlugin extends Plugin {
    @PluginMethod
    public void guncelle(PluginCall call) {
        String veri = call.getString("veri");
        if (veri == null) {
            call.reject("veri yok");
            return;
        }
        getContext().getSharedPreferences(VakitWidget.PREFS, Context.MODE_PRIVATE).edit().putString("veri", veri).apply();
        VakitWidget.hepsiniGuncelle(getContext());
        call.resolve();
    }
}
