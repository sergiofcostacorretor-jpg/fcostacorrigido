package meu.fcosta.app2026;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

/** Mostra so o site fcostacorretor.com, sem nenhuma barra ou botao por cima (pedido do Sergio, 24/12/2026). Tudo que nao e do site (WhatsApp, telefone, mapas, redes) abre no aplicativo certo. */
public class MainActivity extends Activity {
    static final String SITE = "https://fcostacorretor.com/";
    static final int ARQUIVO = 7;

    WebView web;
    FrameLayout cheia;
    View videoCheio;
    WebChromeClient.CustomViewCallback fimVideo;
    ValueCallback<Uri[]> escolha;
    long ultimaAbertura;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.tela);
        web = findViewById(R.id.web);
        cheia = findViewById(R.id.cheia);
        margens(findViewById(R.id.raiz));

        // versao de teste: deixa o teste automatico enxergar a pagina
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(true);
        s.setAllowFileAccess(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setBackgroundColor(0xFF000000);
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new Janela());
        web.setDownloadListener((url, ua, disp, tipo, tam) -> { if (url.startsWith("http")) abreFora(Uri.parse(url)); });

        if (b == null || web.restoreState(b) == null) web.loadUrl(SITE);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::voltar);
    }

    /** Android 15+ desenha embaixo das barras do sistema: afasta o conteudo delas e do teclado. */
    void margens(View raiz) {
        raiz.setOnApplyWindowInsetsListener((v, i) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets m = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(m.left, m.top, m.right, m.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            return i.consumeSystemWindowInsets();
        });
    }

    static boolean doSite(Uri u) {
        String h = u.getHost();
        return "https".equals(u.getScheme()) && h != null && (h.equals("fcostacorretor.com") || h.endsWith(".fcostacorretor.com"));
    }

    /** true = ja foi resolvido fora da pagina. */
    boolean trata(Uri u, boolean principal) {
        String esq = u.getScheme() == null ? "" : u.getScheme().toLowerCase();
        if (esq.equals("http") || esq.equals("https")) {
            if (!principal || doSite(u)) return false; // paginas do site e videos embutidos ficam aqui
            Uri zap = conversa(u);
            return zap != null ? abreZap(zap, u) : abreFora(u);
        }
        if (esq.equals("about") || esq.equals("data") || esq.equals("blob") || esq.equals("javascript")) return false;
        if (esq.equals("intent")) {
            try {
                Intent i = Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME);
                Uri d = i.getData();
                if (d != null && "whatsapp".equals(d.getScheme())) return abreZap(d, null);
                // so aceita links comuns: uma pagina nao pode escolher telas internas de outros aplicativos
                String volta = i.getStringExtra("browser_fallback_url");
                if (volta != null && volta.startsWith("https://")) return abreFora(Uri.parse(volta));
            } catch (Exception e) { /* link invalido */ }
            return true;
        }
        if (esq.equals("whatsapp")) return abreZap(u, null);
        if (esq.equals("tel") || esq.equals("mailto") || esq.equals("sms") || esq.equals("geo") || esq.equals("market")) return abreFora(u);
        return true;
    }

    /** wa.me/55... e api.whatsapp.com/send viram o endereco que abre a conversa direto. */
    static Uri conversa(Uri u) {
        String h = u.getHost() == null ? "" : u.getHost().toLowerCase();
        String num = null;
        if (h.equals("wa.me") && u.getPathSegments().size() <= 1) {
            num = u.getLastPathSegment();
            if (num != null && !num.matches("\\d{8,15}")) return null; // wa.me/message/... fica com o WhatsApp
        } else if (h.equals("api.whatsapp.com") && "send".equals(u.getLastPathSegment())) {
            num = u.getQueryParameter("phone");
        } else return null;
        Uri.Builder z = new Uri.Builder().scheme("whatsapp").authority("send");
        if (num != null) z.appendQueryParameter("phone", num.replaceAll("\\D", ""));
        String t = u.getQueryParameter("text");
        if (t != null) z.appendQueryParameter("text", t);
        return z.build();
    }

    boolean abreZap(Uri zap, Uri reserva) {
        // o site tenta mais de um caminho seguido: abre uma vez so
        long agora = SystemClock.elapsedRealtime();
        if (agora - ultimaAbertura < 2500) return true;
        ultimaAbertura = agora;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, zap));
        } catch (ActivityNotFoundException e) {
            // celular sem WhatsApp: abre a pagina dele no navegador
            Uri.Builder w = new Uri.Builder().scheme("https").authority("api.whatsapp.com").path("send");
            String q = zap.getEncodedQuery();
            abreFora(reserva != null ? reserva : w.encodedQuery(q).build());
        }
        return true;
    }

    boolean abreFora(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException | SecurityException e) {
            Toast.makeText(this, R.string.nao_abriu, Toast.LENGTH_LONG).show();
        }
        return true;
    }

    class Cliente extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return trata(r.getUrl(), r.isForMainFrame());
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame()) {
                v.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='background:#000;color:#fff;font:20px sans-serif;padding:40px;text-align:center'>"
                        + getString(R.string.sem_internet) + "<p><a href='" + SITE + "' style='color:#E3CFA4'>" + getString(R.string.tentar) + "</a>", "text/html", "utf-8", null);
            }
        }
    }

    class Janela extends WebChromeClient {
        /** O site pede confirmacao ao sair da pagina (sair-fixo.js). No aplicativo essa janela so atrapalha: segue direto. */
        @Override
        public boolean onJsBeforeUnload(WebView v, String url, String msg, android.webkit.JsResult r) {
            r.confirm();
            return true;
        }

        /** Links que pedem outra aba: usa uma pagina provisoria so para descobrir o endereco. */
        @Override
        public boolean onCreateWindow(WebView v, boolean dialogo, boolean toque, Message msg) {
            if (!toque) return false;
            WebView p = new WebView(MainActivity.this);
            p.setWebViewClient(new WebViewClient() {
                boolean feito;

                boolean vai(Uri u) {
                    if (feito || "about".equals(u.getScheme())) return true;
                    feito = true;
                    if (!trata(u, true)) web.loadUrl(u.toString());
                    p.post(p::destroy);
                    return true;
                }

                @Override
                public boolean shouldOverrideUrlLoading(WebView x, WebResourceRequest r) { return vai(r.getUrl()); }

                @Override
                public void onPageStarted(WebView x, String url, Bitmap i) { if (url != null && !feito) vai(Uri.parse(url)); }
            });
            ((WebView.WebViewTransport) msg.obj).setWebView(p);
            msg.sendToTarget();
            return true;
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams par) {
            if (escolha != null) escolha.onReceiveValue(null);
            escolha = cb;
            Intent i = par.createIntent();
            if (par.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try {
                startActivityForResult(i, ARQUIVO);
            } catch (ActivityNotFoundException e) {
                escolha = null;
                return false;
            }
            return true;
        }

        @Override
        public void onShowCustomView(View v, CustomViewCallback cb) {
            if (videoCheio != null) { cb.onCustomViewHidden(); return; }
            videoCheio = v;
            fimVideo = cb;
            cheia.addView(v);
            cheia.setVisibility(View.VISIBLE);
        }

        @Override
        public void onHideCustomView() { fechaVideo(); }
    }

    void fechaVideo() {
        if (videoCheio == null) return;
        cheia.removeView(videoCheio);
        cheia.setVisibility(View.GONE);
        videoCheio = null;
        if (fimVideo != null) fimVideo.onCustomViewHidden();
        fimVideo = null;
    }

    @Override
    protected void onActivityResult(int cod, int res, Intent d) {
        super.onActivityResult(cod, res, d);
        if (cod != ARQUIVO || escolha == null) return;
        Uri[] r = null;
        if (res == RESULT_OK && d != null && d.getClipData() != null) {
            r = new Uri[d.getClipData().getItemCount()];
            for (int k = 0; k < r.length; k++) r[k] = d.getClipData().getItemAt(k).getUri();
        } else if (res == RESULT_OK) r = WebChromeClient.FileChooserParams.parseResult(res, d);
        escolha.onReceiveValue(r);
        escolha = null;
    }

    void voltar() {
        if (videoCheio != null) fechaVideo();
        else if (web.canGoBack()) web.goBack();
        else finish();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { voltar(); }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }
}
