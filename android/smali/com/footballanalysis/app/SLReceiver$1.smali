.class Lcom/footballanalysis/app/SLReceiver$1;
.super Ljava/lang/Object;
.source "SLReceiver.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/footballanalysis/app/SLReceiver;->onReceive(Landroid/content/Context;Landroid/content/Intent;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/footballanalysis/app/SLReceiver;

.field final synthetic val$app:Landroid/content/Context;

.field final synthetic val$pr:Landroid/content/BroadcastReceiver$PendingResult;


# direct methods
.method constructor <init>(Lcom/footballanalysis/app/SLReceiver;Landroid/content/Context;Landroid/content/BroadcastReceiver$PendingResult;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 15
    iput-object p1, p0, Lcom/footballanalysis/app/SLReceiver$1;->this$0:Lcom/footballanalysis/app/SLReceiver;

    iput-object p2, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$app:Landroid/content/Context;

    iput-object p3, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$pr:Landroid/content/BroadcastReceiver$PendingResult;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 3

    .prologue
    .line 17
    :try_start_0
    iget-object v0, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$app:Landroid/content/Context;

    invoke-static {v0}, Lcom/footballanalysis/app/SLNotify;->tick(Landroid/content/Context;)V
    :try_end_5
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_5} :catch_b
    .catchall {:try_start_0 .. :try_end_5} :catchall_17

    iget-object v0, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$pr:Landroid/content/BroadcastReceiver$PendingResult;

    invoke-virtual {v0}, Landroid/content/BroadcastReceiver$PendingResult;->finish()V

    .line 18
    :goto_a
    return-void

    .line 17
    :catch_b
    move-exception v0

    :try_start_c
    iget-object v0, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$app:Landroid/content/Context;

    invoke-static {v0}, Lcom/footballanalysis/app/SLNotify;->reschedule(Landroid/content/Context;)V
    :try_end_11
    .catchall {:try_start_c .. :try_end_11} :catchall_17

    iget-object v0, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$pr:Landroid/content/BroadcastReceiver$PendingResult;

    invoke-virtual {v0}, Landroid/content/BroadcastReceiver$PendingResult;->finish()V

    goto :goto_a

    :catchall_17
    move-exception v0

    iget-object v1, p0, Lcom/footballanalysis/app/SLReceiver$1;->val$pr:Landroid/content/BroadcastReceiver$PendingResult;

    invoke-virtual {v1}, Landroid/content/BroadcastReceiver$PendingResult;->finish()V

    throw v0
.end method
