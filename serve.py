#!/usr/bin/env python3
"""Local server for the WebGL learning sandbox: static files from ./site, SPA fallback to index.html
(as the original host does), Range support for video, no caching.  Run: python3 serve.py  -> http://127.0.0.1:8768"""
import http.server, os, re, sys
LOG=os.environ.get('SERVE_LOG')=='1'
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'site')
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def send_head(s):
        p=s.translate_path(s.path.split('?')[0])
        if not os.path.isfile(p) and not os.path.isdir(p) and not re.search(r'\.\w{2,5}$',s.path.split('?')[0]): s.path='/index.html'
        rng=s.headers.get('Range'); p=s.translate_path(s.path.split('?')[0])
        if rng and os.path.isfile(p):
            m=re.match(r'bytes=(\d*)-(\d*)',rng); size=os.path.getsize(p)
            a=int(m.group(1) or 0); b=int(m.group(2)) if m.group(2) else size-1; b=min(b,size-1)
            f=open(p,'rb'); f.seek(a); s._rem=b-a+1
            s.send_response(206); s.send_header('Content-Type',s.guess_type(p)); s.send_header('Content-Range',f'bytes {a}-{b}/{size}')
            s.send_header('Content-Length',str(b-a+1)); s.send_header('Accept-Ranges','bytes'); s.end_headers()
            class L:
                def __init__(x,f,n): x.f=f;x.n=n
                def read(x,k=-1):
                    k=x.n if k<0 else min(k,x.n); d=x.f.read(k); x.n-=len(d); return d
                def close(x): x.f.close()
            return L(f,s._rem)
        return super().send_head()
    def end_headers(s):
        s.send_header('Cache-Control','no-store'); super().end_headers()
    def guess_type(s,p):
        if p.endswith('.wasm'): return 'application/wasm'
        if p.endswith(('.bin','.vs','.fs')): return 'application/octet-stream'
        return super().guess_type(p)
    def log_message(s,fmt,*a):
        if 'video' in s.path or LOG: sys.stderr.write(f'{s.command} {s.path} {s.headers.get("Range")} -> {a[1:2]}\n')
http.server.ThreadingHTTPServer.allow_reuse_address=True
http.server.ThreadingHTTPServer.request_queue_size=256
http.server.ThreadingHTTPServer.daemon_threads=True
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8770
print(f"Serving WebGL sandbox at http://127.0.0.1:{port}/  (Ctrl+C to stop)")
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
