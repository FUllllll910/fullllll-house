"""Keep the original real-3D app runnable on file:// by embedding GPU texture assets."""
from pathlib import Path
import base64,mimetypes,re,zipfile,shutil
root=Path(__file__).resolve().parents[1];dist=root/'dist';out=root.parent/'delivery';out.mkdir(exist_ok=True)
html=(dist/'index.html').read_text()
embedded=0
for src in re.findall(r'<script[^>]*src="([^"]+)"[^>]*></script>',html):
 js=(dist/src.removeprefix('./')).read_text()
 for asset in (root/'public').rglob('*'):
  if not asset.is_file() or asset.suffix.lower() not in ['.jpg','.jpeg','.png','.webp','.wav']:continue
  relative='./'+asset.relative_to(root/'public').as_posix()
  if relative not in js:continue
  uri='data:'+mimetypes.guess_type(asset.name)[0]+';base64,'+base64.b64encode(asset.read_bytes()).decode()
  js=js.replace(relative,uri);embedded+=1
 js=js.replace('</script','<\\/script')
 html=re.sub(r'<script[^>]*src="'+re.escape(src)+r'"[^>]*></script>',lambda _: '<script type="module">'+js+'</script>',html)
for href in re.findall(r'<link[^>]*href="([^"]+\.css)"[^>]*>',html):
 css=(dist/href.removeprefix('./')).read_text()
 html=re.sub(r'<link[^>]*href="'+re.escape(href)+r'"[^>]*>',lambda _: '<style>'+css+'</style>',html)
html=re.sub(r'<link[^>]*href="https://fonts\.[^"]*"[^>]*>','',html)
preview=out/'FUllllll-House-3D-Cel-Preview';preview.mkdir(exist_ok=True)
(preview/'打开3D预览.html').write_text(html)
for name in ['fuchenlu-resume.pdf','fuchenlu-portfolio.pdf']:shutil.copy2(root/'public'/name,preview/name)
(preview/'查看说明.txt').write_text('''FUllllll’s House · 原始三维结构 / 赛璐璐风格修订版\n\n这是以你上传的原始源码重新制作的版本，保留两层建筑、进屋/出门、室外拖动环绕/滚轮缩放、室内滚轮导览及原有个人内容。\n不是上一次的二维插画小岛，不含贝壳计数、收集任务或沙滩快捷导航。\n\n使用方式：\n1. 完整解压本 ZIP，再用 Chrome 或 Edge 打开“打开3D预览.html”。\n2. 点击房门附近的热点进屋；滚动鼠标沿原来的路径参观；Esc 或顶部“出门”返回室外。\n3. 图片纹理和音频已内嵌，不需安装 Node.js 或启动服务器。请保留旁边两个 PDF 文件。\n4. 设备需要支持 WebGL 2。启动失败时会明确显示原项目的静态封面和错误提示，不会用插画冒充三维。\n5. 茶几上的简历纸可以点击拿起；海滩的贝壳和小树枝附近藏有细节交互。\n6. 不修改线上网页，不上传 GitHub。\n\n本次重点：\n- 真正的 Toon 三段光照、轻微笔触、结构描边、紫色与薄荷色配色。\n- 原始两层外观及全部室内内容保留；外墙与楼层装饰带改为空心结构。\n- 扩大楼梯洞口，修正下楼路径与木栈道板条方向。\n- 写字模式仅在点击沙面后出现，离开后继续原来的游览；没有任务计数。\n\n验证边界：\nTypeScript 与正式构建已通过；2525 个镜头采样点通过门洞、外墙、楼层装饰带、楼板孔及楼梯实体检查。\n当前云浏览器无 WebGL，因此新材质的实际 GPU 渲染、完整镜头视锥、所有家具及触屏实机尚未完成视觉验收。\n这些检查不等于保证所有视角没有穿模。\n''',encoding='utf-8-sig')
with zipfile.ZipFile(out/'FUllllll-House-3D-Cel-Preview.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in preview.rglob('*'):
  if p.is_file():z.write(p,Path(preview.name)/p.relative_to(preview))
with zipfile.ZipFile(out/'FUllllll-House-3D-Cel-Source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in root.rglob('*'):
  if not p.is_file():continue
  rel=p.relative_to(root)
  if any(k in rel.parts for k in ['node_modules','.git','dist']):continue
  if p.name.startswith('.env') and p.name!='.env.example':continue
  z.write(p,Path('FUllllll-House')/rel)
assert not re.search(r'<script[^>]+src=',html)
assert not re.search(r'[\"\']\./photos/',html),'An unembedded texture would fail on file://'
for p in out.glob('*.zip'):
 with zipfile.ZipFile(p) as z:assert z.testzip() is None
 print(p.name,round(p.stat().st_size/1024/1024,2),'MB')
print('Embedded GPU/image/audio resources:',embedded)
