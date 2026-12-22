package com.footballanalysis.app;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** J리그 공식 경기 페이지에서 상태·점수만 읽기 (알림용). */
public final class SLJl {
    private SLJl() {}

    private static String find(String re, String s) { Matcher m = Pattern.compile(re).matcher(s); return m.find() ? m.group(1) : ""; }

    /** {pre|in|post|cancel, 홈점수, 원정점수, 시간} */
    static String[] status(String html) throws Exception {
        String t = html.replace("\\\"", "\"");
        Matcher m = Pattern.compile("\"type\":\"(pre|in|post)-game\",\"tournament").matcher(t);
        if (!m.find()) throw new Exception("no match header");
        int e = t.indexOf("\"variant\":\"game-details\"", m.start());
        String s = t.substring(m.start(), e > 0 ? e : Math.min(t.length(), m.start() + 12000));
        int h = s.indexOf("\"homeTeam\":{"), a = s.indexOf("\"awayTeam\":{");
        if (h < 0 || a < 0) throw new Exception("no teams");
        String hs = s.substring(h, h < a ? a : s.length()), as = s.substring(a, a < h ? h : s.length());
        String st = m.group(1), per = find("\"periodOfTime\":\"([a-z-]+)\"", s), min = find("\"passedMinutes\":(\\d+)", s);
        if (s.contains("\"isCanceled\":true")) st = "cancel";
        String name = per.equals("first-half") ? "전반" : per.equals("second-half") ? "후반" : per.startsWith("extra") ? "연장" : "";
        return new String[]{st, st.equals("pre") ? "" : find("\"score\":(\\d+)", hs), st.equals("pre") ? "" : find("\"score\":(\\d+)", as), name + (name.length() > 0 && min.length() > 0 ? " " + min + "분" : "")};
    }
}
