from pathlib import Path
import sys
root = Path(sys.argv[1])
service = root / 'app/src/main/java/com/meow/videohelper/VideoAccessibilityService.java'
main = root / 'app/src/main/java/com/meow/videohelper/MainActivity.java'
gradle = root / 'app/build.gradle'

def change(s, old, new, label):
    found=s.count(old)
    if found != 1: raise RuntimeError(f'{label}: expected 1 match, got {found}')
    return s.replace(old,new,1)

s=service.read_text()
s=change(s, '    private long lastClickAt;', '''    private long lastClickAt;
    private long lastScanLogAt;
    private String lastScanLog = "";

    private void recordScan(String status) {
        Prefs.of(this).edit().putString("scan_state", status).apply();
        long now = SystemClock.elapsedRealtime();
        if (!status.equals(lastScanLog) && now - lastScanLogAt > 8000L) {
            lastScanLogAt = now;
            lastScanLog = status;
            ActivityLog.add(this, "扫描诊断：" + status);
        }
    }
''', 'scan logger')
s=change(s,'        if (!Prefs.enabled(this) || !Prefs.autoRetry(this) || TextUtils.isEmpty(target)) return;\n        AccessibilityNodeInfo root = getRootInActiveWindow();\n        if (root == null || root.getPackageName() == null || !target.contentEquals(root.getPackageName())) return;', '''        if (!Prefs.enabled(this) || !Prefs.autoRetry(this) || TextUtils.isEmpty(target)) return;
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) {
            recordScan("无法获取当前窗口；可能是播放器未暴露无障碍控件");
            return;
        }
        if (root.getPackageName() == null || !target.contentEquals(root.getPackageName())) {
            recordScan("当前前台窗口与所选目标 App 不一致");
            return;
        }''','root diag')
s=change(s, '        List<AccessibilityNodeInfo> candidateButtons = new ArrayList<>();\n        StringBuilder visibleText', '''        List<AccessibilityNodeInfo> candidateButtons = new ArrayList<>();
        List<String> nearMissButtons = new ArrayList<>();
        StringBuilder visibleText''','near miss list')
s=change(s, '                if (DecisionPolicy.isAllowedPlaybackButton(buttonText)) candidateButtons.add(node);', '''                if (DecisionPolicy.isAllowedPlaybackButton(buttonText)) {
                    candidateButtons.add(node);
                } else if (nearMissButtons.size() < 3 && buttonText.length() <= 28
                    && (buttonText.contains("继续") || buttonText.contains("重试") || buttonText.contains("退出")
                        || buttonText.toLowerCase(java.util.Locale.ROOT).contains("continue"))) {
                    nearMissButtons.add(buttonText);
                }''','candidate diag')
s=change(s, '        if (DecisionPolicy.containsRestrictedConfirmation(visibleText.toString())) return;\n        if (candidateButtons.isEmpty()) return;', '''        if (DecisionPolicy.containsRestrictedConfirmation(visibleText.toString())) {
            recordScan("出现需要本人确认的提示，未自动操作");
            return;
        }
        if (candidateButtons.isEmpty()) {
            recordScan(nearMissButtons.isEmpty()
                ? "目标窗口已读取，但没有匹配的续播按钮"
                : "看到疑似弹窗文字：" + android.text.TextUtils.join(" / ", nearMissButtons)
                  + "；按钮不在精确匹配规则内");
            return;
        }''','decision diag')
s=change(s,'        if (retryWindowCount >= 5) return;', '''        if (retryWindowCount >= 5) {
            recordScan("自动点击达到保护上限，每分钟最多尝试五次");
            return;
        }''','cooldown diag')
s=change(s,'                ActivityLog.add(this, "已点击播放按钮：" + label);', '''                recordScan("已执行点击：" + label);
                ActivityLog.add(this, "已点击播放按钮：" + label);''','clicked diag')
s=change(s,'        }\n    }\n\n    private String combine(CharSequence a, CharSequence b)', '''        }
        recordScan("发现续播按钮，但点击未完成（可能是网页容器限制）");
    }

    private String combine(CharSequence a, CharSequence b)''','click fail diag')
service.write_text(s)

s=main.read_text()
s=change(s,'            + "\\n猫球状态：" + Prefs.of(this).getString("bubble_state", "尚未检测到服务启动")', '''            + "\\n猫球状态：" + Prefs.of(this).getString("bubble_state", "尚未检测到服务启动")
            + "\\n最近扫描：" + Prefs.of(this).getString("scan_state", "尚未进行扫描")''','UI status')
main.write_text(s)

s=gradle.read_text()
s=change(s,"versionCode 2\n        versionName '1.0.1'", "versionCode 3\n        versionName '1.0.2'", 'version bump')
gradle.write_text(s)
print('v1.0.2 diagnostics applied')
