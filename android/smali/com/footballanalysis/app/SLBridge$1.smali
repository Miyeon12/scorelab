.class Lcom/footballanalysis/app/SLBridge$1;
.super Ljava/lang/Object;
.source "SLBridge.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/footballanalysis/app/SLBridge;->request()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/footballanalysis/app/SLBridge;


# direct methods
.method constructor <init>(Lcom/footballanalysis/app/SLBridge;)V
    .registers 2

    .prologue
    .line 23
    iput-object p1, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 5

    .prologue
    const/4 v2, 0x1

    const/4 v3, 0x0

    .line 25
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x21

    if-lt v0, v1, :cond_55

    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    # getter for: Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;
    invoke-static {v0}, Lcom/footballanalysis/app/SLBridge;->access$000(Lcom/footballanalysis/app/SLBridge;)Landroid/app/Activity;

    move-result-object v0

    const-string v1, "android.permission.POST_NOTIFICATIONS"

    invoke-virtual {v0, v1}, Landroid/app/Activity;->checkSelfPermission(Ljava/lang/String;)I

    move-result v0

    if-eqz v0, :cond_55

    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    .line 26
    # getter for: Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;
    invoke-static {v0}, Lcom/footballanalysis/app/SLBridge;->access$000(Lcom/footballanalysis/app/SLBridge;)Landroid/app/Activity;

    move-result-object v0

    const-string v1, "sl_notify"

    invoke-virtual {v0, v1, v3}, Landroid/app/Activity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    const-string v1, "asked"

    invoke-interface {v0, v1, v3}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result v0

    if-nez v0, :cond_55

    .line 27
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    # getter for: Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;
    invoke-static {v0}, Lcom/footballanalysis/app/SLBridge;->access$000(Lcom/footballanalysis/app/SLBridge;)Landroid/app/Activity;

    move-result-object v0

    const-string v1, "sl_notify"

    invoke-virtual {v0, v1, v3}, Landroid/app/Activity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v1, "asked"

    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 28
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    # getter for: Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;
    invoke-static {v0}, Lcom/footballanalysis/app/SLBridge;->access$000(Lcom/footballanalysis/app/SLBridge;)Landroid/app/Activity;

    move-result-object v0

    new-array v1, v2, [Ljava/lang/String;

    const-string v2, "android.permission.POST_NOTIFICATIONS"

    aput-object v2, v1, v3

    const/16 v2, 0x4d

    invoke-virtual {v0, v1, v2}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V

    .line 30
    :cond_54
    :goto_54
    return-void

    .line 29
    :cond_55
    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    # getter for: Lcom/footballanalysis/app/SLBridge;->act:Landroid/app/Activity;
    invoke-static {v0}, Lcom/footballanalysis/app/SLBridge;->access$000(Lcom/footballanalysis/app/SLBridge;)Landroid/app/Activity;

    move-result-object v0

    invoke-static {v0}, Lcom/footballanalysis/app/SLNotify;->allowed(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_54

    iget-object v0, p0, Lcom/footballanalysis/app/SLBridge$1;->this$0:Lcom/footballanalysis/app/SLBridge;

    invoke-virtual {v0}, Lcom/footballanalysis/app/SLBridge;->settings()V

    goto :goto_54
.end method
