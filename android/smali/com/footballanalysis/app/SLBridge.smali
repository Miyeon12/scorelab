.class public Lcom/footballanalysis/app/SLBridge;
.super Ljava/lang/Object;
.source "SLBridge.java"


# instance fields
.field private final act:Landroid/app/Activity;


# direct methods
.method public constructor <init>(Landroid/app/Activity;)V
    .registers 2

    .prologue
    .line 16
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    return-void
.end method

.method static synthetic access$000(Lcom/footballanalysis/app/SLBridge;)Landroid/app/Activity;
    .registers 2

    .prologue
    .line 13
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    return-object v0
.end method


# virtual methods
.method public allowed()Z
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 20
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-static {v0}, Lcom/footballanalysis/app/SLNotify;->allowed(Landroid/content/Context;)Z

    move-result v0

    return v0
.end method

.method public launch()Ljava/lang/String;
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 56
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-virtual {v0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v1

    .line 57
    if-nez v1, :cond_b

    const-string v0, ""

    .line 60
    :cond_a
    :goto_a
    return-object v0

    .line 58
    :cond_b
    const-string v0, "fid"

    invoke-virtual {v1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 59
    const-string v2, "fid"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->removeExtra(Ljava/lang/String;)V

    .line 60
    if-nez v0, :cond_a

    const-string v0, ""

    goto :goto_a
.end method

.method public request()V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 23
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    new-instance v1, Lcom/footballanalysis/app/SLBridge$1;

    invoke-direct {v1, p0}, Lcom/footballanalysis/app/SLBridge$1;-><init>(Lcom/footballanalysis/app/SLBridge;)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 32
    return-void
.end method

.method public setWatch(Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 44
    :try_start_0
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0, p1}, Lorg/json/JSONArray;-><init>(Ljava/lang/String;)V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_5} :catch_30

    .line 45
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    const-string v1, "sl_notify"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/app/Activity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v1, "watch"

    invoke-interface {v0, v1, p1}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v1, "opts"

    if-nez p2, :cond_1e

    const-string p2, "{}"

    :cond_1e
    invoke-interface {v0, v1, p2}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 46
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-static {v0}, Lcom/footballanalysis/app/SLNotify;->channels(Landroid/content/Context;)V

    .line 47
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-static {v0}, Lcom/footballanalysis/app/SLNotify;->reschedule(Landroid/content/Context;)V

    .line 48
    :goto_2f
    return-void

    .line 44
    :catch_30
    move-exception v0

    goto :goto_2f
.end method

.method public settings()V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 36
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1a

    if-lt v0, v1, :cond_24

    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.settings.APP_NOTIFICATION_SETTINGS"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.provider.extra.APP_PACKAGE"

    iget-object v2, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-virtual {v2}, Landroid/app/Activity;->getPackageName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    .line 38
    :goto_19
    const/high16 v1, 0x10000000

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 39
    :try_start_1e
    iget-object v1, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-virtual {v1, v0}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    :try_end_23
    .catch Ljava/lang/Exception; {:try_start_1e .. :try_end_23} :catch_49

    .line 40
    :goto_23
    return-void

    .line 37
    :cond_24
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.settings.APPLICATION_DETAILS_SETTINGS"

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "package:"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-object v3, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    invoke-virtual {v3}, Landroid/app/Activity;->getPackageName()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-direct {v0, v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    goto :goto_19

    .line 39
    :catch_49
    move-exception v0

    goto :goto_23
.end method

.method public test()V
    .registers 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 51
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;

    const-string v1, "sl_live"

    const/16 v2, 0x3e7

    const-string v3, "\uc2a4\ucf54\uc5b4\ub7a9 \uc54c\ub9bc \ud14c\uc2a4\ud2b8"

    const-string v4, "\uc774\ub807\uac8c \ub4dd\uc810\u00b7\uacbd\uae30 \uc2dc\uc791\u00b7\uc885\ub8cc \uc54c\ub9bc\uc774 \uc640\uc694."

    const/4 v5, 0x0

    invoke-static/range {v0 .. v5}, Lcom/footballanalysis/app/SLNotify;->show(Landroid/content/Context;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 52
    return-void
.end method

.method public version()I
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 18
    const/4 v0, 0x2

    return v0
.end method
