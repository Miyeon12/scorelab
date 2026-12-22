package com.footballanalysis.app;

import android.net.Uri;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/** 웹 화면이 직접 못 읽는 사이트(다음 스포츠, J리그 공식 경기 페이지)를 앱이 대신 받아 준다. 그 밖의 주소는 거절. */
public final class SLProxy {
    private SLProxy() {}

    static final String DAUM = "https://sports.daum.net/api/", JL = "https://www.jleague.jp/match/", JLE = "https://www.jleague.jp/en/match/";

    static boolean ok(String u) { return u != null && (u.startsWith(DAUM) || u.startsWith(JL) || u.startsWith(JLE)) && !u.contains("..") && !u.contains("@"); }

    public static WebResourceResponse get(Uri uri) {
        String u = uri.getQueryParameter("u");
        if (!ok(u)) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        try {
            HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
            h.setConnectTimeout(15000);
            h.setReadTimeout(20000);
            boolean daum = u.startsWith(DAUM);
            if (daum) h.setRequestProperty("Referer", "https://sports.daum.net/");
            h.setRequestProperty("Accept", daum ? "application/json" : "text/html");
            h.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
            int code = h.getResponseCode();
            InputStream in = code >= 400 ? h.getErrorStream() : h.getInputStream();
            if (in == null) in = new ByteArrayInputStream(new byte[0]);
            if (code >= 300 && code < 400) code = 502; // 웹뷰는 3xx 응답을 만들 수 없음
            Map<String, String> m = new HashMap<>();
            m.put("Cache-Control", "no-store");
            return new WebResourceResponse(daum ? "application/json" : "text/plain", "utf-8", code, code >= 400 ? "Error" : "OK", m, in);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 502, "Bad Gateway", null, new ByteArrayInputStream(e.toString().getBytes()));
        }
    }
}
