"""Actual reusable plush meshes + sofa-scale review render. Blender 4.3, CPU Cycles.
The GLB contains only the four toys, in the current sofa's local coordinates.
"""
import bpy, math, os
from mathutils import Vector
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
M={}
def mat(name,color,fabric=True):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 n=m.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=.88 if fabric else .42
 if fabric:
  p.inputs['Sheen Weight'].default_value=.35
  noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=260;noise.inputs['Detail'].default_value=2
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.14;bump.inputs['Distance'].default_value=.002
  m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
 M[name]=m;return name
for name,c in {'ink':(.032,.024,.052),'ivory':(.94,.88,.8),'pink':(.93,.32,.55),'softpink':(1,.65,.73),'yellow':(.96,.74,.28),'cream':(.98,.85,.47),'rose':(.84,.12,.24),'blue':(.10,.32,.59),'white':(1,.98,.95),'purple':(.48,.30,.63),'sofa':(.42,.28,.55),'seat':(.61,.45,.72),'back':(.52,.36,.64),'thread':(.72,.57,.81),'wood':(.25,.16,.12)}.items():mat(name,c)
TOYS=[]
current=[]
def finish(o,name,m):
 o.name=name;o.data.materials.append(M[m]);current.append(o)
 if o.type=='MESH':
  for p in o.data.polygons:p.use_smooth=True
 return o

def ball(name,p,s,m,rot=0):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=p);o=bpy.context.object;o.scale=s;o.rotation_euler[1]=rot
 return finish(o,name,m)

def line(name,pts,m,r=.003):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=14;c.bevel_depth=r;c.bevel_resolution=3
 sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for b,p in zip(sp.bezier_points,pts):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return finish(o,name,m)

def softbox(name,p,s,m,bevel=.05):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new('Soft upholstery edges','BEVEL');mod.width=bevel;mod.segments=5
 o.modifiers.new('Weighted cushion normals','WEIGHTED_NORMAL');return finish(o,name,m)

def ear(name,points,widths,m):
 # Tailored tapered curved loft: rounded tip, broad seam, no stacked cones.
 verts=[];faces=[];N=12
 for i,(p,w) in enumerate(zip(points,widths)):
  for j in range(N):
   a=2*math.pi*j/N;verts.append((p[0]+math.cos(a)*w,p[1]+math.sin(a)*w*.55,p[2]))
 for i in range(len(points)-1):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;faces.append((a,b,b+N,a+N))
 faces.append(tuple(range(N-1,-1,-1)));faces.append(tuple((len(points)-1)*N+j for j in range(N)))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
 sub=o.modifiers.new('Sewn soft silhouette','SUBSURF');sub.levels=2;sub.render_levels=2;return finish(o,name,m)

def eyes(cx,cy,cz,spacing=.045,rx=.009,rz=.015):
 for side in [-1,1]:
  ball('embroidered eye',(cx+side*spacing,cy,cz),(rx,.004,rz),'ink')
  ball('eye highlight',(cx+side*spacing-.002,cy+.004,cz+.004),(rx*.23,.002,rz*.18),'white')

def smile(cx,cy,cz,w=.025):line('embroidered smile',[(cx-w,cy,cz+.004),(cx,cy+.002,cz-.006),(cx+w,cy,cz+.004)],'ink',.0023)
def cheeks(cx,cy,cz,d=.07):
 for s in [-1,1]:ball('blush patch',(cx+s*d,cy,cz),(.017,.003,.007),'softpink')
def seam_ring(cx,cy,cz,rx,rz,m='ivory'):
 pts=[(cx+rx*math.cos(a),cy,cz+rz*math.sin(a)) for a in [2*math.pi*i/32 for i in range(33)]]
 line('stitched face seam',pts,m,.0013)

def toy_begin():
 global current;current=[]
def toy_end(name):
 global TOYS
 empty=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(empty)
 for o in current:o.parent=empty
 TOYS+=current+[empty]

# Sofa seat top .57; slight compression/contact is deliberate. All toys face +Y.
# Kuromi — asymmetrical jester ears, pink skull, embroidered face and ruffled collar.
toy_begin();x=.61;y=.035;z=.57
ball('Kuromi padded body',(x,y,z+.105),(.075,.062,.10),'ink')
for s in [-1,1]:
 ball('Kuromi boot',(x+s*.052,y+.045,z+.025),(.043,.06,.03),'ink')
 ball('Kuromi hand',(x+s*.086,y+.02,z+.115),(.025,.032,.047),'ivory',s*.4)
ball('Kuromi hood',(x,y,z+.26),(.123,.079,.113),'ink')
ball('Kuromi face',(x,y+.064,z+.245),(.092,.025,.078),'ivory')
seam_ring(x,y+.076,z+.245,.088,.072)
for s in [-1,1]:
 ear('Kuromi curved jester ear',[(x+s*.073,y,z+.32),(x+s*.115,y,z+.38),(x+s*.145,y-.008,z+.435),(x+s*.156,y,z+.44)],[.047,.041,.012,.003],'ink')
 ball('Kuromi pink pompom',(x+s*.154,y,z+.442),(.018,.016,.018),'pink')
for s in [-1,0,1]:ball('Kuromi collar',(x+s*.041,y+.038,z+.165),(.03,.022,.026),'purple')
eyes(x,y+.089,z+.258,.039,.01,.013)
line('Kuromi brow left',[(x-.059,y+.084,z+.278),(x-.037,y+.091,z+.272)],'ink',.003)
line('Kuromi brow right',[(x+.059,y+.084,z+.278),(x+.037,y+.091,z+.272)],'ink',.003)
ball('Kuromi nose',(x,y+.091,z+.239),(.009,.006,.006),'pink');smile(x,y+.086,z+.224,.015);cheeks(x,y+.083,z+.237,.067)
ball('pink skull badge',(x,y+.072,z+.335),(.029,.012,.024),'pink')
softbox('skull teeth',(x,y+.077,z+.314),(.024,.012,.015),'pink',.004)
for s in [-1,1]:ball('skull eye',(x+s*.01,y+.084,z+.337),(.005,.003,.006),'ink')
toy_end('Kuromi')
# My Melody — softly bent ears, hood piping, bow and paw embroidery.
toy_begin();x=.21;y=.065;z=.57
ball('Melody body',(x,y,z+.10),(.078,.06,.098),'ivory')
for s in [-1,1]:
 ball('Melody foot',(x+s*.05,y+.04,z+.026),(.043,.055,.03),'ivory')
 ball('Melody sleeve',(x+s*.077,y+.015,z+.12),(.028,.032,.047),'pink',s*.4)
ball('Melody hood',(x,y,z+.249),(.115,.077,.107),'pink')
ball('Melody face',(x,y+.061,z+.235),(.091,.028,.072),'ivory');seam_ring(x,y+.075,z+.235,.089,.07,'softpink')
ear('Melody upright ear',[(x-.063,y,z+.313),(x-.08,y,z+.378),(x-.078,y,z+.43),(x-.07,y,z+.449)],[.042,.038,.027,.003],'pink')
ear('Melody floppy ear',[(x+.065,y,z+.313),(x+.09,y,z+.38),(x+.133,y+.01,z+.395),(x+.15,y+.03,z+.369)],[.044,.04,.03,.003],'pink')
ball('Melody inner ear',(x-.078,y+.019,z+.397),(.017,.012,.036),'softpink')
eyes(x,y+.089,z+.244,.037,.008,.011);ball('Melody golden nose',(x,y+.093,z+.227),(.012,.005,.008),'yellow');smile(x,y+.087,z+.212,.012);cheeks(x,y+.083,z+.225,.065)
for s in [-1,1]:ball('Melody bow loop',(x-.084+s*.021,y+.064,z+.32),(.025,.014,.02),'softpink',s*.4)
ball('Melody bow knot',(x-.084,y+.078,z+.32),(.012,.01,.012),'white')
toy_end('My Melody')
# Usagi — tall soft ears, little cream body, lively embroidered W mouth.
toy_begin();x=-.23;y=.06;z=.57
ball('Usagi body',(x,y,z+.105),(.075,.06,.097),'cream')
for s in [-1,1]:
 ball('Usagi foot',(x+s*.044,y+.04,z+.023),(.033,.045,.026),'cream')
 ball('Usagi arm',(x+s*.077,y+.008,z+.12),(.026,.027,.044),'cream',s*.45)
ball('Usagi round head',(x,y,z+.26),(.108,.078,.099),'cream')
for s in [-1,1]:
 ear('Usagi long ear',[(x+s*.049,y,z+.323),(x+s*.059,y,z+.397),(x+s*.062,y,z+.47),(x+s*.056,y,z+.493)],[.029,.026,.021,.003],'cream')
 ball('Usagi inner ear',(x+s*.06,y+.016,z+.42),(.012,.012,.052),'softpink',s*.06)
eyes(x,y+.079,z+.268,.037,.009,.014)
for s in [-1,1]:line('Usagi eyebrow',[(x+s*.025,y+.071,z+.301),(x+s*.046,y+.066,z+.306)],'ink',.0025)
ball('Usagi nose',(x,y+.084,z+.251),(.007,.004,.005),'rose')
line('Usagi W smile',[(x-.021,y+.076,z+.238),(x-.012,y+.082,z+.231),(x,y+.084,z+.239),(x+.012,y+.082,z+.231),(x+.021,y+.076,z+.238)],'ink',.0025)
cheeks(x,y+.072,z+.245,.067)
line('Usagi forehead stitch',[(x-.03,y-.074,z+.31),(x,y-.078,z+.34),(x+.025,y-.07,z+.32)],'yellow',.001)
toy_end('Usagi')
# Kirby — broad smooth pink silhouette, blue satin eyes, red soft feet.
toy_begin();x=-.63;y=.04;z=.57
for s in [-1,1]:ball('Kirby red shoe',(x+s*.064,y+.043,z+.031),(.064,.082,.034),'rose',s*.15)
ball('Kirby body',(x,y,z+.142),(.132,.109,.125),'pink')
for s in [-1,1]:ball('Kirby flipper',(x+s*.13,y+.006,z+.14),(.046,.045,.071),'pink',s*.65)
for s in [-1,1]:
 ball('Kirby eye embroidered outline',(x+s*.034,y+.102,z+.177),(.017,.007,.035),'ink')
 ball('Kirby blue eye base',(x+s*.034,y+.109,z+.163),(.011,.004,.017),'blue')
 ball('Kirby eye light',(x+s*.034,y+.111,z+.192),(.008,.003,.013),'white')
cheeks(x,y+.097,z+.142,.081);smile(x,y+.111,z+.127,.019)
line('Kirby rear seam',[(x,y-.108,z+.1),(x,y-.11,z+.17),(x,y-.083,z+.226)],'softpink',.0015)
toy_end('Kirby')
# Export the exact toys rendered below as one reusable web asset.
bpy.ops.object.select_all(action='DESELECT')
for o in TOYS:o.select_set(True)
bpy.context.view_layer.objects.active=TOYS[0]
bpy.ops.export_scene.gltf(filepath=ROOT+'/public/models/sofa-plush-preview.glb',use_selection=True,export_format='GLB',export_apply=True)
# Reference sofa dimensions match FineFurniture.tsx, decorative pillows relocated for review.
current=[]
for x in [-.8,.8]:
 for y in [-.3,.3]:ball('wooden foot',(x,y,.1),(.045,.045,.1),'wood')
softbox('existing sofa base',(0,0,.3),(2.05,.9,.25),'sofa',.09)
softbox('existing sofa back',(0,-.35,.65),(1.95,.2,.6),'sofa',.09)
for x in [-.93,.93]:softbox('existing sofa arm',(x,0,.53),(.19,.88,.5),'sofa',.085)
for x in [-.44,.44]:
 softbox('seat cushion',(x,.08,.48),(.83,.65,.18),'seat',.075)
 softbox('back cushion',(x,-.22,.76),(.8,.18,.36),'back',.07)
 line('seat piping',[(x+.355*math.copysign(abs(math.cos(a))**.32,math.cos(a)),.08+.265*math.copysign(abs(math.sin(a))**.32,math.sin(a)),.557) for a in [2*math.pi*i/64 for i in range(65)]],'thread',.002)
# Stage floor and light only, not exported.
mat('floor',(.18,.13,.22));softbox('studio floor',(0,0,-.035),(200,200,.05),'floor',0)
world=bpy.context.scene.world;world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.32,.27,.42,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.35
for name,p,power,size,col in [('window',(1.5,3,4),350,4,(1,.83,.94)),('fill',(-3,1,2.5),220,3,(.75,.82,1)),('rim',(0,-2.5,3),350,2,(1,.68,.45))]:
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=col;o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(2.6,5.5,2.9));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.56))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=2.65
s=bpy.context.scene;s.camera=cam;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=96;s.cycles.use_denoising=False;s.render.resolution_x=1500;s.render.resolution_y=1050;s.render.resolution_percentage=100;s.view_settings.view_transform='AgX';s.render.image_settings.file_format='PNG';s.render.filepath=ROOT+'/public/previews/sofa-plush.png'
bpy.ops.wm.save_as_mainfile(filepath=ROOT+'/scripts/plush/sofa-plush.blend');bpy.ops.render.render(write_still=True)
