.class public Lcom/footballanalysis/app/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"


# static fields
.field private static final HOST:Ljava/lang/String; = "appassets.androidplatform.net"


# instance fields
.field private web:Landroid/webkit/WebView;


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 23
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    return-void
.end method

.method static synthetic access$000()Landroid/webkit/WebResourceResponse;
    .registers 1

    .line 23
    invoke-static {}, Lcom/footballanalysis/app/MainActivity;->notFound()Landroid/webkit/WebResourceResponse;

    move-result-object v0

    return-object v0
.end method

.method static synthetic access$100(Ljava/lang/String;)Ljava/lang/String;
    .registers 1

    .line 23
    invoke-static {p0}, Lcom/footballanalysis/app/MainActivity;->mime(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static mime(Ljava/lang/String;)Ljava/lang/String;
    .registers 2

    .line 82
    const-string v0, ".html"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_b

    const-string p0, "text/html"

    return-object p0

    .line 83
    :cond_b
    const-string v0, ".js"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_16

    const-string p0, "application/javascript"

    return-object p0

    .line 84
    :cond_16
    const-string v0, ".css"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_21

    const-string p0, "text/css"

    return-object p0

    .line 85
    :cond_21
    const-string v0, ".png"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_2c

    const-string p0, "image/png"

    return-object p0

    .line 86
    :cond_2c
    const-string v0, ".svg"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_37

    const-string p0, "image/svg+xml"

    return-object p0

    .line 87
    :cond_37
    const-string v0, ".json"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_4b

    const-string v0, ".webmanifest"

    invoke-virtual {p0, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_48

    goto :goto_4b

    .line 88
    :cond_48
    const-string p0, "application/octet-stream"

    return-object p0

    .line 87
    :cond_4b
    :goto_4b
    const-string p0, "application/json"

    return-object p0
.end method

.method private static notFound()Landroid/webkit/WebResourceResponse;
    .registers 8

    .line 78
    new-instance v7, Landroid/webkit/WebResourceResponse;

    const-string v1, "text/plain"

    const-string v2, "utf-8"

    const/16 v3, 0x194

    const-string v4, "Not Found"

    const/4 v5, 0x0

    const/4 v6, 0x0

    move-object v0, v7

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    return-object v7
.end method


# virtual methods
.method public onBackPressed()V
    .registers 2

    .line 100
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    if-eqz v0, :cond_e

    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->goBack()V

    goto :goto_11

    .line 101
    :cond_e
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    .line 102
    :goto_11
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .registers 5

    .line 29
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 30
    invoke-virtual {p0}, Lcom/footballanalysis/app/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object v0

    .line 31
    const-string v1, "#0B130F"

    invoke-static {v1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v2

    invoke-virtual {v0, v2}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 32
    invoke-static {v1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v2

    invoke-virtual {v0, v2}, Landroid/view/Window;->setNavigationBarColor(I)V

    .line 34
    new-instance v0, Landroid/webkit/WebView;

    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    iput-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    .line 35
    invoke-static {v1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result v1

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    .line 36
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object v0

    .line 37
    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 38
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 39
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setDatabaseEnabled(Z)V

    .line 40
    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 41
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    .line 42
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0}, Landroid/webkit/WebSettings;->getUserAgentString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, " FootballAnalysisApp/1.0"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setUserAgentString(Ljava/lang/String;)V

    .line 44
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v1, Lcom/footballanalysis/app/MainActivity$1;

    invoke-direct {v1, p0}, Lcom/footballanalysis/app/MainActivity$1;-><init>(Lcom/footballanalysis/app/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v1, Lcom/footballanalysis/app/SLBridge;

    invoke-direct {v1, p0}, Lcom/footballanalysis/app/SLBridge;-><init>(Landroid/app/Activity;)V

    const-string v2, "SLNative"

    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 72
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {p0, v0}, Lcom/footballanalysis/app/MainActivity;->setContentView(Landroid/view/View;)V

    .line 73
    if-eqz p1, :cond_6d

    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0, p1}, Landroid/webkit/WebView;->restoreState(Landroid/os/Bundle;)Landroid/webkit/WebBackForwardList;

    goto :goto_74

    .line 74
    :cond_6d
    iget-object p1, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    const-string v0, "https://appassets.androidplatform.net/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    .line 75
    :goto_74
    return-void
.end method

.method protected onPause()V
    .registers 2

    .line 106
    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    .line 107
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V

    .line 108
    return-void
.end method

.method protected onResume()V
    .registers 2

    .line 112
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    .line 113
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V

    .line 114
    return-void
.end method

.method protected onSaveInstanceState(Landroid/os/Bundle;)V
    .registers 3

    .line 93
    invoke-super {p0, p1}, Landroid/app/Activity;->onSaveInstanceState(Landroid/os/Bundle;)V

    .line 94
    iget-object v0, p0, Lcom/footballanalysis/app/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0, p1}, Landroid/webkit/WebView;->saveState(Landroid/os/Bundle;)Landroid/webkit/WebBackForwardList;

    .line 95
    return-void
.end method

.method static proxy(Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;
    .registers 12

    :try_start
    const-string v0, "u"
    invoke-virtual {p0, v0}, Landroid/net/Uri;->getQueryParameter(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v0
    if-eqz v0, :bad
    const-string v1, "https://sports.daum.net/api/"
    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z
    move-result v1
    if-eqz v1, :bad

    new-instance v1, Ljava/net/URL;
    invoke-direct {v1, v0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V
    invoke-virtual {v1}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;
    move-result-object v1
    check-cast v1, Ljava/net/HttpURLConnection;

    const/16 v2, 0x3a98
    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V
    const/16 v2, 0x4e20
    invoke-virtual {v1, v2}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V
    const-string v2, "Referer"
    const-string v3, "https://sports.daum.net/"
    invoke-virtual {v1, v2, v3}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V
    const-string v2, "Accept"
    const-string v3, "application/json"
    invoke-virtual {v1, v2, v3}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V
    const-string v2, "User-Agent"
    const-string v3, "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"
    invoke-virtual {v1, v2, v3}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getResponseCode()I
    move-result v6

    const/16 v2, 0x190
    if-lt v6, v2, :ok
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;
    move-result-object v10
    const-string v9, "Error"
    goto :got
    :ok
    invoke-virtual {v1}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;
    move-result-object v10
    const-string v9, "OK"
    :got
    if-nez v10, :hasbody
    new-instance v10, Ljava/io/ByteArrayInputStream;
    const/4 v2, 0x0
    new-array v2, v2, [B
    invoke-direct {v10, v2}, Ljava/io/ByteArrayInputStream;-><init>([B)V
    :hasbody

    new-instance v8, Ljava/util/HashMap;
    invoke-direct {v8}, Ljava/util/HashMap;-><init>()V
    const-string v2, "Cache-Control"
    const-string v3, "no-store"
    invoke-virtual {v8, v2, v3}, Ljava/util/HashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    move v3, v6
    move-object v4, v9
    move-object v5, v8
    move-object v6, v10
    new-instance v0, Landroid/webkit/WebResourceResponse;
    const-string v1, "application/json"
    const-string v2, "utf-8"
    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    return-object v0
    :try_end
    .catch Ljava/lang/Exception; {:try_start .. :try_end} :err

    :err
    move-exception v7
    invoke-virtual {v7}, Ljava/lang/Throwable;->toString()Ljava/lang/String;
    move-result-object v7
    invoke-virtual {v7}, Ljava/lang/String;->getBytes()[B
    move-result-object v7
    new-instance v0, Landroid/webkit/WebResourceResponse;
    const-string v1, "text/plain"
    const-string v2, "utf-8"
    const/16 v3, 0x1f6
    const-string v4, "Bad Gateway"
    const/4 v5, 0x0
    new-instance v6, Ljava/io/ByteArrayInputStream;
    invoke-direct {v6, v7}, Ljava/io/ByteArrayInputStream;-><init>([B)V
    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    return-object v0

    :bad
    invoke-static {}, Lcom/footballanalysis/app/MainActivity;->notFound()Landroid/webkit/WebResourceResponse;
    move-result-object v0
    return-object v0
.end method
