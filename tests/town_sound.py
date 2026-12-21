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
url='http://127.0.0.1:%s/town-sound/'%http.server_port
with sync_playwright() as p:
 for engine in [p.webkit,p.chromium]:
  b=engine.launch()
  t=b.new_page(viewport={'width':768,'height':1024},is_mobile=True,has_touch=True)
  t.set_default_timeout(7500)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(url)
  for width,height in [(375,812),(1024,768),(768,1024)]:
   t.set_viewport_size(dict(width=width,height=height))
   assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  for method in ['inline','buffer','link']:
   t.tap('[data-method='+method+']')
   t.wait_for_function("document.getElementById('report').textContent.includes('播放已结束')")
   t.tap('#use')
   t.tap('[data-act=unit][data-val="1"]')
   t.tap('[data-act=card][data-val="8"]')
   t.wait_for_function("document.getElementById('note').textContent.includes('播放已结束')")
   for k in ['slow','spell']:
    t.tap('[data-act=play][data-val='+k+']')
    t.wait_for_function("document.getElementById('note').textContent.includes('播放')")
    t.tap('[data-act=stop]')
   t.reload()
   assert t.get_attribute('[data-method='+method+']','aria-pressed')=='true'
   print(engine.name,method,'passed',flush=True)
  t.route('**/*.mp3',lambda r:r.abort())
  t.tap('[data-method=inline]')
  t.wait_for_function("document.getElementById('report').textContent.includes('播放已结束')")
  t.tap('#use');t.tap('[data-act=unit][data-val="1"]');t.tap('[data-act=mode][data-val="3"]')
  t.wait_for_function("document.getElementById('note').textContent.includes('播放已结束')")
  assert not errors,errors
  b.close()
http.shutdown()
