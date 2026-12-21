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
  for dev,w,h,ua in [('phone',375,812,'iPhone MicroMessenger'),('tablet',768,1024,'iPad MicroMessenger'),('tablet',1024,768,'Android Tablet MicroMessenger'),('desktop',1366,768,'Windows NT')]:
   t=b.new_page(viewport=dict(width=w,height=h),screen=dict(width=w,height=h),user_agent=ua,has_touch=True,is_mobile=dev!='desktop')
   t.set_default_timeout(10000)
   errors=[]
   t.on('pageerror',lambda e:errors.append(str(e)))
   t.goto(url)
   t.tap('#wxplay')
   t.wait_for_selector('#tabs a')
   assert t.evaluate('WX.layout')==dev
   assert t.evaluate('lite') or dev=='desktop'
   t.tap('#letters button:nth-child(13)')
   t.tap('.word:nth-child(2)')
   for idx,reading in enumerate(['normal','slow','spell']):
    t.locator('#pron button').nth(idx).tap()
    t.wait_for_function("voice.currentTime>0 && !voice.error && activeName==='"+reading+"'")
    assert t.evaluate('entry().w')=='moon'
   t.tap('#letters button:nth-child(22)')
   t.tap('.word:nth-child(2)')
   t.select_option('#diff',index=3)
   for i in [1,2,3,4,5,6,7,8,9,0]:
    t.locator('#tabs a').nth(i).tap()
    t.wait_for_function('mode=='+str(i))
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(dev,i,'overflow')
    assert t.evaluate("""[...document.querySelectorAll('.word,.target')].every(b=>b.getBoundingClientRect().bottom<=document.querySelector('#toast').getBoundingClientRect().top)""")
    if i==3:
     assert t.locator('.target').count()==(4 if dev=='phone' else 5)
     k=t.evaluate("Array.from(document.querySelectorAll('.target')).findIndex(b=>+b.dataset.id===at)")
     if dev=='desktop':t.keyboard.press(str(k+1))
     else:t.locator('.target').nth(k).tap()
     t.wait_for_function('answered')
   t.select_option('#platform','desktop' if dev!='desktop' else 'phone')
   t.wait_for_function("WX.layout!='"+dev+"'")
   assert t.evaluate('db.stars>0')
   assert not errors,errors
   print(engine.name,dev,w,'passed',flush=True)
   t.close()
  b.close()
http.shutdown()
