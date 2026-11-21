from pathlib import Path
import sys
root = Path(sys.argv[1])
service = root/'app/src/main/java/com/meow/videohelper/VideoAccessibilityService.java'
main = root/'app/src/main/java/com/meow/videohelper/MainActivity.java'
gradle = root/'app/build.gradle'

def replace_once(text, old, new, label):
    if text.count(old) != 1:
        raise RuntimeError(f'{label}: expected one match, got {text.count(old)}')
    return text.replace(old, new, 1)

s=service.read_text()
s=replace_once(s,'    private WindowManager.LayoutParams bubbleLayout;','    private WindowManager.LayoutParams bubbleLayout;\n    private long lastBubbleAttempt;','bubble field')
s=replace_once(s,'            updateBubble();\n            handler.postDelayed(this, 3500L);','''            if (bubble == null && SystemClock.elapsedRealtime() - lastBubbleAttempt >= 12000L) {
                showBubble(); // Recover from transient OEM overlay failures, without flooding the log.
            }
            updateBubble();
            handler.postDelayed(this, 3500L);''','monitor retry')
s=replace_once(s,'        showBubble();\n        preferenceListener = (prefs, key) -> {','''        ActivityLog.add(this, "无障碍服务已连接，准备显示猫球");
        Prefs.of(this).edit().putBoolean("service_connected", true).apply();
        showBubble();
        preferenceListener = (prefs, key) -> {''','service connected')
s=replace_once(s,'            if (Prefs.TARGET.equals(key)) {\n                resetMediaTracking();\n            }\n            updateBubble();','''            if (Prefs.TARGET.equals(key)) {
                resetMediaTracking();
            }
            if ("bubble_refresh_request".equals(key)) {
                if (bubble != null && windowManager != null) {
                    try { windowManager.removeView(bubble); } catch (RuntimeException ignored) {}
                    bubble = null;
                }
                showBubble();
            }
            updateBubble();''','service listener')
s=replace_once(s,'    private void showBubble() {\n        if (windowManager == null || bubble != null) return;','''    private void showBubble() {
        if (windowManager == null || bubble != null) return;
        lastBubbleAttempt = SystemClock.elapsedRealtime();
        Prefs.of(this).edit().putString("bubble_state", "尝试创建猫球...").apply();''','show bubble start')
s=replace_once(s,'            windowManager.addView(bubble, bubbleLayout);\n            updateBubble();','''            windowManager.addView(bubble, bubbleLayout);
            updateBubble();
            Prefs.of(this).edit().putString("bubble_state", "已添加到屏幕（喵 ON / OFF）").apply();
            ActivityLog.add(this, "猫球已创建：屏幕左侧约 260dp 位置");''','show bubble success')
s=replace_once(s,'            ActivityLog.add(this, "悬浮球显示失败，请检查系统权限");','''            String reason = e.getClass().getSimpleName() + (e.getMessage() == null ? "" : ": " + e.getMessage());
            if (reason.length() > 160) reason = reason.substring(0, 160);
            Prefs.of(this).edit().putString("bubble_state", "创建失败：" + reason).apply();
            ActivityLog.add(this, "猫球创建失败：" + reason);''','show bubble error')
s=replace_once(s,'    public void onDestroy() {\n        handler.removeCallbacks(monitor);','''    public void onDestroy() {
        Prefs.of(this).edit().putBoolean("service_connected", false).putString("bubble_state", "服务已退出").apply();
        handler.removeCallbacks(monitor);''','service destroy')
service.write_text(s)

s=main.read_text()
s=replace_once(s,'        access.addView(mediaPermissionButton);','''        access.addView(mediaPermissionButton);
        Button bubbleRetry = action("重新显示猫球（诊断）", v -> {
            Prefs.of(this).edit().putLong("bubble_refresh_request", System.currentTimeMillis()).apply();
            Toast.makeText(this, "已请求重新创建猫球；请查看运行日志", Toast.LENGTH_LONG).show();
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(this::refresh, 900L);
        });
        access.addView(bubbleRetry);''','main retry button')
s=replace_once(s,'            + "\\n" + (Prefs.enabled(this) ? "● 自动续播运行中" : "○ 自动续播暂停中"));','''            + "\\n" + (Prefs.enabled(this) ? "● 自动续播已开启" : "○ 自动续播已暂停")
            + "\\n猫球状态：" + Prefs.of(this).getString("bubble_state", "尚未检测到服务启动")
            + (Prefs.of(this).getBoolean("service_connected", false) ? "" : "\\n提示：蓝色小人是系统快捷按钮，并不代表本服务正在运行"));''','main status')
main.write_text(s)

s=gradle.read_text()
s=replace_once(s,"versionCode 1\n        versionName '1.0.0'", "versionCode 2\n        versionName '1.0.1'", 'version')
gradle.write_text(s)
print('Patched v1.0.1 overlay diagnostics', root)
