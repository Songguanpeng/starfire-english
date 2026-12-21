const voices=["../lab51/media/f1413ecb7db039d63dc3.mp3", "../lab51/media/2ea3366d26037ba4c01f.mp3", "../lab51/media/8be79f64a6df8ebdaf04.mp3", "../lab51/media/ba82b5bf8d6a86a03f08.mp3", "../lab51/media/05aa565d146c76936a2b.mp3", "../lab51/media/425b55070e1645a14a21.mp3", "../lab51/media/9759bfbf2c9701e097c7.mp3", "../lab51/media/e172ab2870fe8f9c21f1.mp3", "../lab51/media/90182172cf109608a14a.mp3", "../lab51/media/1dc1f93b9d84e7c78dbc.mp3", "../lab51/media/238e5a0ee450a034cc52.mp3", "../lab51/media/192d4bfb9bf068071cbb.mp3", "../lab51/media/f851e4cd5d25aa8ba346.mp3", "../lab51/media/4598f5cf9ee105ac263b.mp3", "../lab51/media/a61bdd9a2ed375b423c9.mp3", "../lab51/media/374807be13ea255e1415.mp3", "../lab51/media/57e67129b9acee457cad.mp3", "../lab51/media/31227106a881bf038492.mp3", "../lab51/media/72aa5c0efb7d498e8508.mp3", "../lab51/media/2b5c78adb46cd78760d0.mp3", "../lab51/media/7e9e7865b13381d89c6c.mp3", "../lab51/media/73f5786dbec7e6ee4c77.mp3", "../lab51/media/c9a36f3d44f4234970a5.mp3", "../lab51/media/d21f356b50dee95f6310.mp3", "../lab51/media/c50a07b5493de20bc360.mp3", "../lab51/media/4324c3b9594d30531339.mp3"]
function line(x,y,u,v,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function ring(x,y,r,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
function poly(a,col){c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
function txt(s,x,y,f,col){c.fillStyle=col;c.font='bold '+f+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
function ship(x,y,z,rot){
c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z)
let jet=accent
for(let side of [-1,1]){
c.save();c.scale(side,1)
c.shadowColor=jet;c.shadowBlur=18
poly([[7,25],[14,72+Math.sin(t*40)*6],[22,25]],jet);poly([[10,27],[14,55],[19,27]],'white');c.shadowBlur=0
poly([[2,-27],[49,20],[52,34],[10,22]],'#243762')
poly([[4,-20],[49,20],[13,11]],'#7f96ba')
poly([[5,-20],[43,13],[15,4]],'#f4fafb')
poly([[18,13],[49,23],[52,34],[34,24]],'#4aa4d7')
poly([[33,6],[37,-12],[44,23],[37,21]],'#bfeaff')
line(39,5,42,18,'#ff942b',3)
poly([[5,-32],[18,-10],[23,28],[6,34]],'#304670')
poly([[9,-23],[17,-8],[19,16],[10,9]],'#f3fafc')
poly([[9,16],[19,21],[19,29],[8,29]],'#061b36')
line(10,29,19,29,jet,2)
poly([[0,-60],[10,-10],[8,28],[0,38]],side==1?'#8ca6c0':'white')
poly([[0,-32],[7,-6],[0,3]],'#0b2445');poly([[0,-28],[4,-7],[0,-13]],jet)
poly([[0,5],[6,16],[0,33]],'#19589f')
c.restore()}
c.restore()}
function arcBolt(a,b,x,y){for(let j=1;j<=10;j++){let u=a+(x-a)/(11-j)+(j==10?0:rand()*14-7),v=b+(y-b)/(11-j);line(a,b,u,v,'#cb77ff',8);line(a,b,u,v,'white',2);a=u;b=v}}
