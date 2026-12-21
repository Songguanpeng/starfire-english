from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=http.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%http.server_port
with sync_playwright() as p:
 for engine in [p.chromium,p.webkit]:
  b=engine.launch()
  for width,height in [(375,812),(768,1024),(1024,768),(1366,768)]:
   t=b.new_page(viewport=dict(width=width,height=height),screen=dict(width=width,height=height),has_touch=True,is_mobile=width<1300)
   t.set_default_timeout(7000)
   err=[]
   t.on('pageerror',lambda e:err.append(str(e)))
   t.on('response',lambda r:err.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
   def tap(a,val=None): t.tap('[data-act="'+a+'"]'+('' if val is None else '[data-val="'+str(val)+'"]'))
   def check():assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
   t.goto(url+'town/');check()
   assert t.evaluate('[1,2,3,4,5,6].map(u=>pool(u).length)')==[17,20,16,25,20,98]
   assert t.evaluate("""()=>[1,2,3,4,5,6].every(u=>{unit=u;return ['same','mix'].every(c=>{compare=c;return pool(u).every(x=>alternatives(x).every(y=>x.id!==y.id&&(u===6||y.u===u)&&((c==='same')===(x.cat===y.cat))))})})""")
   tap('unit',2);t.select_option('#topic','文具');t.select_option('#kind','same');t.select_option('#level','5')
   for m in range(7):
    tap('mode',m);check()
    if m==0:
     for k in ['normal','slow','spell']:
      tap('play',k); t.wait_for_function('voice.currentTime>0&&!voice.error')
    elif m<=3:
     assert t.locator('.target button').count()==5
     if m==3:t.wait_for_function('voice.currentTime>0&&!voice.error')
     t.locator('.target button').nth(0).tap()
     if not t.evaluate('locked'):tap('answer',t.evaluate('w.id'))
     assert t.evaluate('locked')
    elif m==4:
     for c in t.evaluate("w.v.includes(' ')?w.v.split(' '):[...w.v]"):t.locator('.tiles button:enabled').filter(has_text=c).first.tap()
     tap('check');assert t.evaluate('locked')
    elif m==5:tap('self')
    else:t.tap('#pad');tap('show');tap('self')
    tap('menu')
   tap('home');tap('unit',6);tap('mode',1);check()
   t.goto(url+'phonics/#W')
   assert t.locator('.word b').all_text_contents()==['window','watch']
   for j in [23,24]:
    t.tap('#letters button:nth-child('+str(j)+')')
    if j==24:assert t.locator('.word b').all_text_contents()==['X-ray','box']
    for k in range(3):
     t.locator('#pron button').nth(k).tap();t.wait_for_function('voice.currentTime>0&&!voice.error')
    t.tap('#tabs a:nth-child(8)');assert t.evaluate('mode===7')
    t.tap('#tabs a:nth-child(1)')
   assert not err,err
   print(engine.name,width,'passed',flush=True);t.close()
  b.close()
http.shutdown()
