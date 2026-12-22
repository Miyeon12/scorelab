.class public Lcom/footballanalysis/app/SLReceiver;
.super Landroid/content/BroadcastReceiver;
.source "SLReceiver.java"


# direct methods
.method public constructor <init>()V
    .registers 1

    .prologue
    .line 8
    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V

    return-void
.end method


# virtual methods
.method public onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .registers 7

    .prologue
    .line 11
    if-nez p2, :cond_f

    const/4 v0, 0x0

    .line 12
    :goto_3
    const-string v1, "com.footballanalysis.app.TICK"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_14

    invoke-static {p1}, Lcom/footballanalysis/app/SLNotify;->reschedule(Landroid/content/Context;)V

    .line 20
    :goto_e
    return-void

    .line 11
    :cond_f
    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v0

    goto :goto_3

    .line 13
    :cond_14
    invoke-virtual {p0}, Lcom/footballanalysis/app/SLReceiver;->goAsync()Landroid/content/BroadcastReceiver$PendingResult;

    move-result-object v0

    .line 14
    invoke-virtual {p1}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v1

    .line 15
    new-instance v2, Ljava/lang/Thread;

    new-instance v3, Lcom/footballanalysis/app/SLReceiver$1;

    invoke-direct {v3, p0, v1, v0}, Lcom/footballanalysis/app/SLReceiver$1;-><init>(Lcom/footballanalysis/app/SLReceiver;Landroid/content/Context;Landroid/content/BroadcastReceiver$PendingResult;)V

    invoke-direct {v2, v3}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    .line 19
    invoke-virtual {v2}, Ljava/lang/Thread;->start()V

    goto :goto_e
.end method
