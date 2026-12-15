import json, re, subprocess, os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(ROOT, 'site')
data = json.load(open(os.path.join(ROOT, '../pavan-immersive/src/data.js').replace('data.js','data.json'))) if False else None
# --- content (same facts as pavan-immersive/src/data.js)
P = [
 ("Lightning Browser Extension","lightning-browser-extension","Alby · core maintainer","2020","The browser wallet for Bitcoin, MetaMask but for Lightning. Deep Lightning and Nostr integration for the web, with extensive work on the provider APIs. Over 40,000 lines contributed.","Extension,Lightning","ffb347","https://github.com/getAlby/lightning-browser-extension"),
 ("Reframe","reframe","Desktop app","2025","Showcase your next product: auto-zoom, webcam bubble, animations, highlights and more. Cross-platform on macOS, Linux and Windows.","Desktop,Video","2fe0d0","https://getreframe.vercel.app"),
 ("getclaw.us","getclaw","Product","2025","An OpenClaw wrapper that deploys your own personal AI assistant in under a minute, reachable on WhatsApp, Telegram, Discord, Slack, Signal or iMessage.","AI,Product","9b7bff","https://getclaw.us"),
 ("Lagnayog","lagnayog","Freelance · client work","2024","A cross-platform matrimony app and website: iOS, Android and web from one codebase, with kundli matching, advanced search and a bilingual Marathi/English experience.","Mobile,Web","ff7a59","https://lagnayog.com"),
 ("Smart payment metadata","payment-metadata","Lightning · specification","2022","Work on the content metadata specification for the Lightning Network: how richer, structured data travels with a payment, making transactions smart and interactive.","Spec,Lightning","5b8cff","https://pavan-joshi.gitbook.io/making-payment-transactions-smart/"),
 ("getalby.com","getalby","Alby · maintaining","2023","The site hosting all of Alby's Lightning and Bitcoin infrastructure.","Web,Lightning","ffd36b","https://getalby.com/"),
 ("CircuitVerse i18n","circuitverse-i18n","GSoC 2021","2021","Built the i18n infrastructure so CircuitVerse could be translated, across the platform, simulator, interactive book, mobile app and docs.","Open source","7fd1a0","https://blog.circuitverse.org/posts/2021/i18n-final-report/"),
 ("Chess BattleGround","chess-battleground","Game","2020","A chess game built in Unity with C#, every component modelled from scratch with Blender, the Unity API and universal render pipelines.","Game,3D","c9a0e8","https://github.com/pavanjoshi914/Chess-BattleGround"),
 ("CPU-Z Pro","cpu-z-pro","Mobile","2020","Reports a device's CPU and system information, pairing a clean interface with deep hardware detail.","Mobile","8fd0ee","https://play.google.com/store/apps/details?id=com.droidcity.cpuzprox&pcampaignid=web_share"),
]
os.makedirs(f'{S}/assets/video/previews/pj', exist_ok=True)
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 84)
small = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 34)
entries = []
for i, (name, slug, tag, year, desc, tags, col, url) in enumerate(P):
    base = f'{S}/assets/video/previews/pj/{slug}'
    if not os.path.exists(base + '.mp4'):
        im = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.text((80, 430), name, font=font, fill=(255, 255, 255, 235)); d.text((84, 540), tag.upper(), font=small, fill=(255, 255, 255, 170))
        im.save(base + '.png')
        c1 = '0x' + col; c2 = '0x06090d'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'gradients=s=1280x720:c0={c1}:c1={c2}:x0=0:y0=0:x1=1280:y1=720:speed=0.015:d=8:r=25', '-i', base + '.png',
                        '-filter_complex', '[0][1]overlay=0:0,format=yuv420p', '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-movflags', '+faststart', base + '.mp4'], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', base + '.mp4', '-frames:v', '1', base + '.jpg'], check=True); os.remove(base + '.png')
    entries.append({"id": f"pj{i:02d}", "name": name, "slug": slug, "description": desc, "clientName": tag, "completionDate": f"{year}-06-01T12:00:00.000Z",
                    "projectLogo": None, "uiColor": col, "tags": tags, "priority": i + 1, "projectURL": url, "caseStudyURL": url,
                    "video": {"filename": f"{slug}.mp4", "url": f"assets/video/previews/pj/{slug}.mp4", "thumbnail": f"assets/video/previews/pj/{slug}.jpg"}})
json.dump(entries, open(f'{S}/cms/projects.json', 'w'))
meta = json.load(open(f'{S}/cms/metadata.json')); meta['title'] = 'Pavan Joshi · Learning sandbox'
meta['description'] = 'Software engineer at Alby, Lightning Browser Extension maintainer. (Learning sandbox, not a public site.)'; meta['ogImage'] = None
json.dump(meta, open(f'{S}/cms/metadata.json', 'w'))
links = [("Email", "mailto:pavanjoshi2050@gmail.com"), ("GitHub", "https://github.com/pavanjoshi914"), ("LinkedIn", "https://www.linkedin.com/in/pavan-joshi-177873192/"), ("X", "https://twitter.com/PavanJ1620"), ("Medium", "https://medium.com/@pavan.techie"), ("Blog", "https://pavanjoshi914.github.io/Blog/")]
json.dump({"links": [{"title": t, "url": u, "id": f"l{i}"} for i, (t, u) in enumerate(links)], "globalType": "contact"}, open(f'{S}/cms/contact.json', 'w'))
# --- patch the app bundle (idempotent)
f = f'{S}/assets/js/app.1795632580760.js'; s = open(f).read()
rep = [
 ('`https://storage.googleapis.com/activetheory-v6.appspot.com/cms/${key}-${dataVersion}.json?v=CMS_DATA_${Date.now()}`', '`cms/${key}.json?v=${Date.now()}`'),
 ('document.title="Active Theory · Creative Digital Experiences"', 'document.title="Pavan Joshi · Learning sandbox"'),
 ('Email us at hello@activetheory.net', 'Email pavanjoshi2050@gmail.com'),
 ('window.open("mailto:hello@activetheory.net")', 'window.open("mailto:pavanjoshi2050@gmail.com")'),
]
for a, b in rep:
    if a in s: s = s.replace(a, b); print('patched', a[:50])
    elif b in s: print('already', b[:50])
    else: print('NOT FOUND', a[:60], file=sys.stderr)
open(f, 'w').write(s)
h = f'{S}/index.html'; t = open(h).read()
t = t.replace('<title>Active Theory · Creative Digital Experiences</title>', '<title>Pavan Joshi · Learning sandbox</title>')
open(h, 'w').write(t)
print('done', len(entries), 'projects')
