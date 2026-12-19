package io.github.caner2005.islamimerkez;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(VakitWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
