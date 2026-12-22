.class public final Lcom/footballanalysis/app/SLProxy;
.super Ljava/lang/Object;
.source "SLProxy.java"


# static fields
.field static final DAUM:Ljava/lang/String; = "https://sports.daum.net/api/"

.field static final JL:Ljava/lang/String; = "https://www.jleague.jp/match/"

.field static final JLE:Ljava/lang/String; = "https://www.jleague.jp/en/match/"


# direct methods
.method private constructor <init>()V
    .registers 1

    .prologue
    .line 15
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public static get(Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;
    .registers 14

    .prologue
    const/4 v5, 0x0

    const/16 v3, 0x1f6

    const/4 v7, 0x0

    const/16 v10, 0x190

    .line 22
    const-string v0, "u"

    invoke-virtual {p0, v0}, Landroid/net/Uri;->getQueryParameter(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 23
    invoke-static {v1}, Lcom/footballanalysis/app/SLProxy;->ok(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_27

    new-instance v0, Landroid/webkit/WebResourceResponse;

    const-string v1, "text/plain"

    const-string v2, "utf-8"

    const/16 v3, 0x194

    const-string v4, "Not Found"

    new-instance v6, Ljava/io/ByteArrayInputStream;

    new-array v7, v7, [B

    invoke-direct {v6, v7}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    .line 40
    :goto_26
    return-object v0

    .line 25
    :cond_27
    :try_start_27
    new-instance v0, Ljava/net/URL;

    invoke-direct {v0, v1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v0

    check-cast v0, Ljava/net/HttpURLConnection;

    .line 26
    const/16 v2, 0x3a98

    invoke-virtual {v0, v2}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    .line 27
    const/16 v2, 0x4e20

    invoke-virtual {v0, v2}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 28
    const-string v2, "https://sports.daum.net/api/"

    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    .line 29
    if-eqz v2, :cond_4b

    const-string v1, "Referer"

    const-string v4, "https://sports.daum.net/"

    invoke-virtual {v0, v1, v4}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 30
    :cond_4b
    const-string v4, "Accept"

    if-eqz v2, :cond_93

    const-string v1, "application/json"

    :goto_51
    invoke-virtual {v0, v4, v1}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 31
    const-string v1, "User-Agent"

    const-string v4, "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"

    invoke-virtual {v0, v1, v4}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    .line 32
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v9

    .line 33
    if-lt v9, v10, :cond_96

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v12

    .line 34
    :goto_65
    if-nez v12, :cond_6f

    new-instance v12, Ljava/io/ByteArrayInputStream;

    const/4 v0, 0x0

    new-array v0, v0, [B

    invoke-direct {v12, v0}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    .line 35
    :cond_6f
    const/16 v0, 0x12c

    if-lt v9, v0, :cond_76

    if-ge v9, v10, :cond_76

    move v9, v3

    .line 36
    :cond_76
    new-instance v11, Ljava/util/HashMap;

    invoke-direct {v11}, Ljava/util/HashMap;-><init>()V

    .line 37
    const-string v0, "Cache-Control"

    const-string v1, "no-store"

    invoke-interface {v11, v0, v1}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 38
    new-instance v6, Landroid/webkit/WebResourceResponse;

    if-eqz v2, :cond_9b

    const-string v7, "application/json"

    :goto_88
    const-string v8, "utf-8"

    if-lt v9, v10, :cond_9e

    const-string v10, "Error"

    :goto_8e
    invoke-direct/range {v6 .. v12}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    move-object v0, v6

    goto :goto_26

    .line 30
    :cond_93
    const-string v1, "text/html"

    goto :goto_51

    .line 33
    :cond_96
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v12

    goto :goto_65

    .line 38
    :cond_9b
    const-string v7, "text/plain"

    goto :goto_88

    :cond_9e
    const-string v10, "OK"
    :try_end_a0
    .catch Ljava/lang/Exception; {:try_start_27 .. :try_end_a0} :catch_a1

    goto :goto_8e

    .line 39
    :catch_a1
    move-exception v0

    move-object v7, v0

    .line 40
    new-instance v0, Landroid/webkit/WebResourceResponse;

    const-string v1, "text/plain"

    const-string v2, "utf-8"

    const-string v4, "Bad Gateway"

    new-instance v6, Ljava/io/ByteArrayInputStream;

    invoke-virtual {v7}, Ljava/lang/Exception;->toString()Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v7}, Ljava/lang/String;->getBytes()[B

    move-result-object v7

    invoke-direct {v6, v7}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    invoke-direct/range {v0 .. v6}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    goto/16 :goto_26
.end method

.method static ok(Ljava/lang/String;)Z
    .registers 2

    .prologue
    .line 19
    if-eqz p0, :cond_2c

    const-string v0, "https://sports.daum.net/api/"

    invoke-virtual {p0, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1a

    const-string v0, "https://www.jleague.jp/match/"

    invoke-virtual {p0, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1a

    const-string v0, "https://www.jleague.jp/en/match/"

    invoke-virtual {p0, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_2c

    :cond_1a
    const-string v0, ".."

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_2c

    const-string v0, "@"

    invoke-virtual {p0, v0}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_2c

    const/4 v0, 0x1

    :goto_2b
    return v0

    :cond_2c
    const/4 v0, 0x0

    goto :goto_2b
.end method
