"""Rebuild the ScoreLab APK: replace assets/www and classes.dex, bump versionCode,
align stored entries, and sign with APK Signature Scheme v2.
usage: build.py ORIG.apk WWW_DIR CLASSES.dex KEY.pem CERT.der OUT.apk VERSION_CODE"""
import hashlib, os, struct, sys, zipfile, zlib
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

orig, www, dex, keyf, certf, out, vcode = sys.argv[1:8]
vcode = int(vcode)
vname = sys.argv[8] if len(sys.argv) > 8 else None   # 원래 '2.0'과 같은 길이여야 함
resdir = sys.argv[9] if len(sys.argv) > 9 else None  # res/ 덮어쓸 파일들 (예: 아이콘)


def patch_version_code(axml: bytes, code: int) -> bytes:
    b = bytearray(axml)
    # string pool starts at offset 8
    sp = 8
    _, hsz, csz, cnt, _, flags, soff, _ = struct.unpack_from('<HHIIIIII', b, sp)
    utf8 = flags & 0x100
    offs = struct.unpack_from('<%dI' % cnt, b, sp + hsz)
    def s(i):
        p = sp + soff + offs[i]
        if utf8:
            n = b[p]; p += 1
            if n & 0x80: p += 1
            n = b[p]; p += 1
            if n & 0x80: n = ((n & 0x7f) << 8) | b[p]; p += 1
            return b[p:p + n].decode('utf-8')
        n = struct.unpack_from('<H', b, p)[0]
        return b[p + 2:p + 2 + n * 2].decode('utf-16le')
    names = [s(i) for i in range(cnt)]
    vi = names.index('versionCode')
    if vname:
        ni = names.index('versionName')
    p = sp + csz
    done = False
    while p < len(b):
        t, h, size = struct.unpack_from('<HHI', b, p)
        if t == 0x0102:  # start element
            ext = p + 16
            attr_start, attr_size, attr_count = struct.unpack_from('<HHH', b, ext + 8)
            a = ext + attr_start
            for k in range(attr_count):
                q = a + k * attr_size
                name = struct.unpack_from('<I', b, q + 4)[0]
                if vname and name == ni:
                    si = struct.unpack_from('<I', b, q + 8)[0]
                    old = names[si]; assert len(old) == len(vname), (old, vname)
                    pp = sp + soff + offs[si]
                    if utf8:
                        pp += 2; b[pp:pp + len(vname)] = vname.encode()
                    else:
                        b[pp + 2:pp + 2 + 2 * len(vname)] = vname.encode('utf-16le')
                if name == vi:
                    assert b[q + 15] in (0x10, 0x11)
                    struct.pack_into('<I', b, q + 16, code)
                    done = True
        p += size
    assert done, 'versionCode not found'
    return bytes(b)


# ---- 1. build unsigned, aligned zip ----
src = zipfile.ZipFile(orig)
entries = []
for info in src.infolist():
    n = info.filename
    if n.startswith('META-INF/'):
        continue
    data = src.read(n)
    if n == 'AndroidManifest.xml':
        data = patch_version_code(data, vcode)
    elif n == 'classes.dex':
        data = open(dex, 'rb').read()
    elif n.startswith('assets/www/'):
        fp = os.path.join(www, n[len('assets/www/'):])
        if not os.path.exists(fp):
            continue  # www에서 지운 파일
        data = open(fp, 'rb').read()
    elif resdir and os.path.exists(os.path.join(resdir, n)):
        data = open(os.path.join(resdir, n), 'rb').read()
    entries.append((n, data, info.compress_type))
# www에 새로 생긴 파일도 넣기
have = {e[0] for e in entries}
for fn in sorted(os.listdir(www)):
    n = 'assets/www/' + fn
    if n not in have and os.path.isfile(os.path.join(www, fn)):
        entries.insert(next(i for i, e in enumerate(entries) if e[0] == 'classes.dex'), (n, open(os.path.join(www, fn), 'rb').read(), zipfile.ZIP_DEFLATED))

buf = bytearray(); cd = bytearray()
DOS_TIME, DOS_DATE = 0, (0 << 9) | (1 << 5) | 1  # 1980-01-01
for n, data, method in entries:
    name = n.encode()
    crc = zlib.crc32(data) & 0xffffffff
    if method == zipfile.ZIP_DEFLATED:
        c = zlib.compressobj(9, zlib.DEFLATED, -15); comp = c.compress(data) + c.flush()
    else:
        comp = data
    off = len(buf)
    extra = b''
    if method == zipfile.ZIP_STORED:
        align = 16384 if n.endswith('.so') else 4
        dstart = off + 30 + len(name)
        pad = (-dstart) % align
        extra = b'\x00' * pad
    buf += struct.pack('<IHHHHHIIIHH', 0x04034b50, 20, 0x0800, method, DOS_TIME, DOS_DATE, crc, len(comp), len(data), len(name), len(extra)) + name + extra + comp
    cd += struct.pack('<IHHHHHHIIIHHHHHII', 0x02014b50, 20, 20, 0x0800, method, DOS_TIME, DOS_DATE, crc, len(comp), len(data), len(name), 0, 0, 0, 0, 0, off) + name
cd_off = len(buf)
eocd = struct.pack('<IHHHHIIH', 0x06054b50, 0, 0, len(entries), len(entries), len(cd), cd_off, 0)
contents, central, eocd = bytes(buf), bytes(cd), bytearray(eocd)

# ---- 2. APK Signature Scheme v2 ----
def chunk_digest(parts):
    ds = []
    for part in parts:
        for i in range(0, len(part), 1 << 20):
            ch = part[i:i + (1 << 20)]
            ds.append(hashlib.sha256(b'\xa5' + struct.pack('<I', len(ch)) + ch).digest())
    return hashlib.sha256(b'\x5a' + struct.pack('<I', len(ds)) + b''.join(ds)).digest()

lp = lambda x: struct.pack('<I', len(x)) + x  # length-prefixed
ALGO = 0x0103  # RSASSA-PKCS1-v1_5 with SHA2-256
digest = chunk_digest([contents, central, bytes(eocd)])  # EOCD cd offset == start of signing block
key = serialization.load_pem_private_key(open(keyf, 'rb').read(), None)
cert = open(certf, 'rb').read()
pub = key.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
signed_data = lp(lp(struct.pack('<I', ALGO) + lp(digest))) + lp(lp(cert)) + lp(b'')
sig = key.sign(signed_data, padding.PKCS1v15(), hashes.SHA256())
signer = lp(signed_data) + lp(lp(struct.pack('<I', ALGO) + lp(sig))) + lp(pub)
v2 = lp(lp(signer))
pair = struct.pack('<Q', 4 + len(v2)) + struct.pack('<I', 0x7109871a) + v2
bsize = len(pair) + 8 + 16
block = struct.pack('<Q', bsize) + pair + struct.pack('<Q', bsize) + b'APK Sig Block 42'
struct.pack_into('<I', eocd, 16, cd_off + len(block))
open(out, 'wb').write(contents + block + central + bytes(eocd))
print('wrote', out, len(contents + block + central + eocd), 'bytes')
