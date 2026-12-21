from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import json,base64
pack=json.loads(Path('town-sound/pack.js').read_text().split('=',1)[1])
for path,enc in pack.items():assert base64.b64decode(enc)==(Path('town')/path).read_bytes()
print(len(pack),'recordings verified',flush=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=http.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/town-audio/'%http.server_port
with sync_playwright() as p:
 for engine in [p.webkit,p.chromium]:
  b=engine.launch()
  for method in ['D','B']:
   t=b.new_page(viewport={'width':768,'height':1024},is_mobile=True,has_touch=True,user_agent='iPad Safari'+(' MicroMessenger' if method=='B' else ''))
   errors=[]
   t.on('pageerror',lambda e:errors.append(str(e)))
   t.set_default_timeout(9000)
   t.goto(url)
   for width,height in [(375,812),(1024,768),(768,1024)]:
    t.set_viewport_size(dict(width=width,height=height))
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert method in t.inner_text('#route')
   t.tap('#try')
   t.wait_for_function("document.querySelector('#report').textContent.includes('播放已结束')")
   t.tap('[data-act=unit][data-val="1"]')
   t.tap('[data-act=card][data-val="8"]')
   t.wait_for_function("document.querySelector('#note').textContent.includes('播放已结束')")
   for k in ['slow','spell']:
    t.tap('[data-act=play][data-val='+k+']')
    t.wait_for_function("document.querySelector('#note').textContent.includes('播放中')")
    t.tap('[data-act=stop]')
   for i in range(7):
    t.tap('#home')
    t.tap('[data-act=unit][data-val="1"]')
    t.tap('[data-act=mode][data-val="'+str(i)+'"]')
   assert not errors,errors
   print(engine.name,method,'passed',flush=True)
   t.close()
  b.close()
http.shutdown()
