package com.whatsapp;
/** Aplicativo de mentira usado so no teste automatico: mostra o que recebeu. Nunca publicar. */
public class Conversa extends android.app.Activity {
    @Override protected void onCreate(android.os.Bundle b) {
        super.onCreate(b);
        android.net.Uri u = getIntent().getData();
        android.util.Log.i("ZAPFALSO", "telefone=" + u.getQueryParameter("phone") + " texto=" + u.getQueryParameter("text"));
        android.widget.TextView t = new android.widget.TextView(this);
        t.setTextSize(22); t.setPadding(40, 200, 40, 40);
        t.setText("CONVERSA ABERTA (teste)\n\n" + u.getQueryParameter("phone") + "\n\n" + u.getQueryParameter("text"));
        setContentView(t);
    }
}
