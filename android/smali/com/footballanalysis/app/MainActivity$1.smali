.class Lcom/footballanalysis/app/MainActivity$1;
.super Landroid/webkit/WebViewClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/footballanalysis/app/MainActivity;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/footballanalysis/app/MainActivity;


# direct methods
.method constructor <init>(Lcom/footballanalysis/app/MainActivity;)V
    .registers 2

    .line 44
    iput-object p1, p0, Lcom/footballanalysis/app/MainActivity$1;->this$0:Lcom/footballanalysis/app/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .registers 5

    .line 47
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    .line 48
    const-string p2, "appassets.androidplatform.net"

    invoke-virtual {p1}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-nez p2, :cond_12

    const/4 p1, 0x0

    return-object p1

    .line 49
    :cond_12
    invoke-virtual {p1}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object p2

    const-string v0, "/proxy"

    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :not_proxy

    invoke-static {p1}, Lcom/footballanalysis/app/MainActivity;->proxy(Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;

    move-result-object p1

    return-object p1

    :not_proxy
    move-object p1, p2

    .line 50
    if-eqz p1, :cond_26

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p2

    if-nez p2, :cond_26

    const-string p2, "/"

    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_28

    :cond_26
    const-string p1, "/index.html"

    .line 51
    :cond_28
    const-string p2, ".."

    invoke-virtual {p1, p2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p2

    if-eqz p2, :cond_35

    # invokes: Lcom/footballanalysis/app/MainActivity;->notFound()Landroid/webkit/WebResourceResponse;
    invoke-static {}, Lcom/footballanalysis/app/MainActivity;->access$000()Landroid/webkit/WebResourceResponse;

    move-result-object p1

    return-object p1

    .line 53
    :cond_35
    :try_start_35
    iget-object p2, p0, Lcom/footballanalysis/app/MainActivity$1;->this$0:Lcom/footballanalysis/app/MainActivity;

    invoke-virtual {p2}, Lcom/footballanalysis/app/MainActivity;->getAssets()Landroid/content/res/AssetManager;

    move-result-object p2

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "www"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2, v0}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object p2

    .line 54
    new-instance v0, Landroid/webkit/WebResourceResponse;

    # invokes: Lcom/footballanalysis/app/MainActivity;->mime(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {p1}, Lcom/footballanalysis/app/MainActivity;->access$100(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    const-string v1, "utf-8"

    invoke-direct {v0, p1, v1, p2}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    :try_end_5d
    .catch Ljava/io/IOException; {:try_start_35 .. :try_end_5d} :catch_5e

    return-object v0

    .line 55
    :catch_5e
    move-exception p1

    .line 56
    # invokes: Lcom/footballanalysis/app/MainActivity;->notFound()Landroid/webkit/WebResourceResponse;
    invoke-static {}, Lcom/footballanalysis/app/MainActivity;->access$000()Landroid/webkit/WebResourceResponse;

    move-result-object p1

    return-object p1
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .registers 5

    .line 62
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    .line 63
    const-string p2, "appassets.androidplatform.net"

    invoke-virtual {p1}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_12

    const/4 p1, 0x0

    return p1

    .line 65
    :cond_12
    :try_start_12
    iget-object p2, p0, Lcom/footballanalysis/app/MainActivity$1;->this$0:Lcom/footballanalysis/app/MainActivity;

    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-direct {v0, v1, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    invoke-virtual {p2, v0}, Lcom/footballanalysis/app/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_1e
    .catch Ljava/lang/Exception; {:try_start_12 .. :try_end_1e} :catch_1f

    .line 67
    goto :goto_20

    .line 66
    :catch_1f
    move-exception p1

    .line 68
    :goto_20
    const/4 p1, 0x1

    return p1
.end method
