from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=http.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/listen/'%http.server_port
with sync_playwright() as p:
 for engine in [p.chromium,p.webkit]:
  b=engine.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'] if engine.name=='chromium' else [])
  t=b.new_page(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
  t.set_default_timeout(8000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(url)
  t.wait_for_selector('#start:enabled')
  for width,height in [(375,812),(768,1024),(1024,768),(1366,768),(375,812)]:
   t.set_viewport_size(dict(width=width,height=height))
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  t.select_option('#unit','6')
  assert t.evaluate('queue.length')==29
  t.select_option('#et','0')
  assert t.evaluate('queue.length')==33
  t.select_option('#ct','0')
  assert t.is_disabled('#start')
  t.select_option('#et','3')
  assert t.evaluate('queue.length')==63
  t.select_option('#ct','3')
  t.select_option('#er','1.25')
  t.select_option('#cr','1.5')
  t.select_option('#gap','0')
  t.select_option('#pick','8')
  t.evaluate("""()=>{window.log=[];audio.addEventListener('ended',()=>log.push([audio.getAttribute('src'),audio.playbackRate]))}""")
  t.tap('#start')
  t.wait_for_function('log.length>=6',timeout=26000)
  assert t.evaluate("log.slice(0,6).every(([s,r],i)=>s===(i<3?'../town/audio/8.mp3':'cn/8.mp3')&&r===(i<3?1.25:1.5))"),t.evaluate('log')
  t.wait_for_function('current().id===9')
  t.tap('#start')
  assert t.evaluate('paused&&audio.paused')
  t.tap('#start');t.wait_for_function('!audio.paused')
  t.tap('#stop')
  t.select_option('#order','ce')
  t.select_option('#cycle','one')
  t.select_option('#et','1');t.select_option('#ct','1')
  t.select_option('#pick','53')
  t.tap('#start')
  t.wait_for_function("lap===2 && current().id===53 && audio.src.endsWith('/cn/53.mp3')",timeout=14000)
  t.tap('#stop')
  t.select_option('#entry','7')
  t.tap('#english')
  t.set_input_files('#file','town/audio/8.mp3')
  t.wait_for_selector('#save:enabled')
  t.tap('#save')
  t.wait_for_timeout(500)
  print(engine.name,t.evaluate("[channel,selected().id,Array.from(custom.keys()),document.getElementById('notice').textContent]"),errors,flush=True)
  t.wait_for_function("custom.has('7-e')")
  t.reload();t.wait_for_selector('#start:enabled')
  assert t.evaluate("queue.length===30&&custom.has('7-e')")
  t.select_option('#pick','7');t.select_option('#order','ec')
  t.tap('#start');t.wait_for_function("audio.src.startsWith('blob:')&&audio.currentTime>0")
  t.tap('#stop')
  t.select_option('#entry','7');t.tap('#english')
  t.on('dialog',lambda d:d.accept())
  t.tap('#remove');t.wait_for_function("queue.length===29&&!custom.has('7-e')")
  if engine.name=='chromium':
   t.tap('#rec')
   t.wait_for_function("recording?.state==='recording'")
   t.wait_for_timeout(1100);t.tap('#rec')
   t.wait_for_selector('#save:enabled')
   t.tap('#cancel')
  t.goto(url+'town.html')
  t.tap('[data-act=unit][data-val="4"]')
  t.tap('a[href="./?unit=4"]')
  t.wait_for_selector('#start:enabled')
  assert t.evaluate("current().u===4")
  assert not errors,errors
  print(engine.name,'bilingual loop, controls, import, persistence passed')
  b.close()
http.shutdown()
