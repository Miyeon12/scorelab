"""AndroidManifest.xml(바이너리)에 알림 권한·리시버 추가"""
import struct, sys
src, out = sys.argv[1:3]
b = open(src, 'rb').read()
assert struct.unpack_from('<HH', b, 0) == (3, 8)
# ---- string pool ----
sp = 8
typ, hsz, csz, cnt, scnt, flags, soff, stoff = struct.unpack_from('<HHIIIIII', b, sp)
assert typ == 1 and scnt == 0
utf8 = bool(flags & 0x100)
offs = struct.unpack_from('<%dI' % cnt, b, sp + hsz)
def rd(i):
    p = sp + soff + offs[i]
    if utf8:
        n = b[p]; p += 1
        if n & 0x80: p += 1
        n = b[p]; p += 1
        if n & 0x80: n = ((n & 0x7f) << 8) | b[p]; p += 1
        return b[p:p + n].decode('utf-8')
    n = struct.unpack_from('<H', b, p)[0]
    return b[p + 2:p + 2 + n * 2].decode('utf-16le')
S = [rd(i) for i in range(cnt)]
def idx(s):
    if s in S: return S.index(s)
    S.append(s); return len(S) - 1
def enc(s):
    if utf8:
        e = s.encode('utf-8'); u = len(s)
        ln = lambda n: bytes([n]) if n < 0x80 else bytes([0x80 | (n >> 8), n & 0xff])
        return ln(u) + ln(len(e)) + e + b'\0'
    e = s.encode('utf-16le'); return struct.pack('<H', len(s)) + e + b'\0\0'
ANS = 'http://schemas.android.com/apk/res/android'
ns, NAME, EXP = idx(ANS), S.index('name'), S.index('exported')
# 리소스 맵에서 name/exported 속성 id 확인
rm = sp + csz
assert struct.unpack_from('<H', b, rm)[0] == 0x0180
rmsz = struct.unpack_from('<I', b, rm + 4)[0]
ids = struct.unpack_from('<%dI' % ((rmsz - 8) // 4), b, rm + 8)
assert ids[NAME] == 0x01010003 and ids[EXP] == 0x01010010, (hex(ids[NAME]), hex(ids[EXP]))
T_STR, T_BOOL = 0x03, 0x12
def start(tag, attrs, line=1):
    a = b''
    for name, kind, v in attrs:
        if kind == 'str':
            si = idx(v); a += struct.pack('<IIIHBBI', ns, name, si, 8, 0, T_STR, si)
        else:
            a += struct.pack('<IIIHBBI', ns, name, 0xFFFFFFFF, 8, 0, T_BOOL, 0xFFFFFFFF if v else 0)
    body = struct.pack('<IIHHHHHH', 0xFFFFFFFF, idx(tag), 20, 20, len(attrs), 0, 0, 0) + a
    return struct.pack('<HHIII', 0x0102, 16, 16 + len(body), line, 0xFFFFFFFF) + body
def end(tag, line=1):
    return struct.pack('<HHIIIII', 0x0103, 16, 24, line, 0xFFFFFFFF, 0xFFFFFFFF, idx(tag))
perms = b''.join(start('uses-permission', [(NAME, 'str', p)]) + end('uses-permission') for p in
                 ['android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED'])
recv = (start('receiver', [(NAME, 'str', 'com.footballanalysis.app.SLReceiver'), (EXP, 'bool', False)]) + start('intent-filter', []) +
        b''.join(start('action', [(NAME, 'str', a)]) + end('action') for a in ['android.intent.action.BOOT_COMPLETED', 'android.intent.action.MY_PACKAGE_REPLACED']) +
        end('intent-filter') + end('receiver'))
# ---- 노드 순회: INTERNET 권한 끝난 뒤 / </application> 앞에 끼워 넣기 ----
p = rm + rmsz
nodes = b''
upi, appi = S.index('uses-permission'), S.index('application')
while p < len(b):
    t, h, size = struct.unpack_from('<HHI', b, p)
    chunk = b[p:p + size]
    if t == 0x0103 and struct.unpack_from('<I', chunk, 20)[0] == appi:
        nodes += recv
    nodes += chunk
    if t == 0x0103 and struct.unpack_from('<I', chunk, 20)[0] == upi and perms:
        nodes += perms; perms = b''
    p += size
assert not perms
# ---- 문자열 풀 다시 쓰기 ----
data = b''; offl = []
for s in S:
    offl.append(len(data)); data += enc(s)
data += b'\0' * ((-len(data)) % 4)
hdr_len = 28 + 4 * len(S)
pool = struct.pack('<HHIIIIII', 1, 28, hdr_len + len(data), len(S), 0, flags, hdr_len, 0) + struct.pack('<%dI' % len(S), *offl) + data
body = pool + b[rm:rm + rmsz] + nodes
open(out, 'wb').write(struct.pack('<HHI', 3, 8, 8 + len(body)) + body)
print('strings', cnt, '->', len(S))
