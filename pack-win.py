from pathlib import Path
import zipfile,json,sys
base=Path(__file__).resolve().parent
runtime=Path(sys.argv[1] if len(sys.argv)>1 else base/'node_modules/electron/dist')
assert (runtime/'version').read_text().strip().lstrip('v')=='45.6.1'
out=base/'build'
out.mkdir(exist_ok=True)
with zipfile.ZipFile(out/'Jishitong-Windows-0.3.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as z:
 for f in runtime.rglob('*'):
  if f.is_file() and f.name!='default_app.asar':
   z.write(f,'Jishitong/'+('济事通.exe' if f.name=='electron.exe' else f.relative_to(runtime).as_posix()))
 z.write(base/'README.md','Jishitong/使用说明.md')
 for folder in ['desktop','app']:
  for f in (base/folder).glob('*'):
   if f.is_file() and f.name not in ('manifest.json','open.js'):
    z.write(f,'Jishitong/resources/app/'+folder+'/'+f.name)
 z.write(base/'package.json','Jishitong/resources/app/package.json')
with zipfile.ZipFile(out/'Jishitong-Windows-0.3.zip') as z:
 assert not z.testzip()
 assert 'Jishitong/济事通.exe' in z.namelist()
 print('Windows package verified',len(z.namelist()))
