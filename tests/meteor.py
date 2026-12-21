from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=http.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%http.server_port
with sync_playwright() as p:
 for engine in [p.webkit,p.chromium]:
  b=engine.launch()
  for width,height in [(375,812),(768,1024),(1366,768)]:
   page=b.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=width<1200)
   page.set_default_timeout(5000)
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url+'meteor/')
   assert page.evaluate("state==='map'&&game===-1&&document.documentElement.scrollWidth<=innerWidth+1")
   assert page.locator('#archive a,#older a').count()==30
   for i in range(3):
    page.tap('[data-game="%d"]'%i);page.tap('#launch')
    for j in range(3):
     page.wait_for_function('step==%d && delay===0'%j)
     page.tap('[data-letter="'+page.evaluate('letter')+'"]')
    page.wait_for_function("state==='bonus'")
    page.tap('#pause');assert page.evaluate("state==='paused'")
    page.tap('#launch')
    page.evaluate("""()=>{if(game===0)objects=[{x:W/2,y:H/3,r:23,vx:0,vy:0,a:0,shape:[[0,0],[15,15],[0,15]]}];if(game===2)objects=[{x:W/2,y:H/3,r:25,vx:0,vy:0,a:0,icon:'🍎'}]}""")
    r=page.locator('#space').bounding_box()
    page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/3)
    page.mouse.down()
    page.wait_for_function('game===1?player.jumps>0:points>0')
    page.mouse.up()
    page.evaluate('()=>{while(points<100)reward({x:50,y:160})}')
    assert page.evaluate("boost>0&&used&&document.getElementById('sky').classList.contains('super')")
    page.evaluate('boost=.01');page.wait_for_function('!boost')
    page.evaluate('timer=.01');page.wait_for_function("state==='end'")
    page.tap('#launch')
   page.reload();assert page.evaluate("game===-1&&db.best.every(x=>x>=100)")
   assert not errors,errors
   print(engine.name,width,'passed',flush=True)
   page.close()
  b.close()
http.shutdown()
