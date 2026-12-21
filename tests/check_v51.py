from pathlib import Path
import re,base64,json,subprocess
old=Path("lab50/index.html").read_text()
root=Path("lab51")
new=(root/"index.html").read_text()
raw=re.findall(r'data:(?:audio/mpeg|image/webp|image/jpeg);base64,([a-zA-Z0-9+/=]+)',old)
paths=re.findall(r'media/[0-9a-f]{20}\.(?:mp3|webp|jpg)',new)
assert len(raw)==len(paths)==240
for a,b in zip(raw,paths):
 assert base64.b64decode(a)==(root/b).read_bytes(),b
for f in [Path("index.html"),root/"index.html"]:
 for js in re.findall(r'<script>(.*?)</script>',f.read_text(),re.S):
  subprocess.run(['node','--check'],input=js.encode(),check=True)
subprocess.run(['node','--check','lab51/device.js'],check=True)
print('240 media references match V50 byte-for-byte. Syntax OK.')
