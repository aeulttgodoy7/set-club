import bpy, math, os
from mathutils import Vector
from math import sin,cos,pi
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'estadios')
os.makedirs(out,exist_ok=True)
def ring(t,a,b,h):
    # Superelipse para las gradas y el borde interior de cada cubierta.
    def ex(x): return math.copysign(abs(x)**power,x)
    return Vector((a*ex(cos(t)),b*ex(sin(t)),h))
def quad(col,*corners):
    data.setdefault(col,([],[]))
    v,f=data[col]
    f.append(tuple(range(len(v),len(v)+len(corners))))
    v.extend(corners)
def strip(col,r1,r2,n=128):
    for i in range(n):
        t=i*2*pi/n; u=(i+1)*2*pi/n
        quad(col,ring(t,*r1),ring(u,*r1),ring(u,*r2),ring(t,*r2))
def beam(col,a,b,r):
    d=(b-a).normalized()
    x=d.orthogonal().normalized()*r
    y=d.cross(x)
    p=[x+y,x-y,-x-y,y-x]
    for j in range(4):quad(col,a+p[j-1],a+p[j],b+p[j],b+p[j-1])
for k in range(4):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    data={}
    power=[.74,.38,.59,.71][k]
    seat=['214372','96674c','224c37','102e5c'][k]
    fascia=['16273e','eee6d6','14392c','152954'][k]
    steel=['8095aa','d7d0bf','ecede8','556781'][k]
    rim=['b2ddfc','fff6e8','edead2','b9d2ff'][k]
    a,b,h=[(16,25,6.1),(16,24,6.0),(16,24.5,6.0),(16,25,6.2)][k]
    for tier,rows in enumerate([[7,10],[8,9],[9,7],[8,7,10]][k]):
        if tier:
            strip(fascia,(a,b,h),(a,b,h+2.7))
            strip('213044',(a-.06,b-.06,h+.6),(a-.06,b-.06,h+2.16))
            strip(rim,(a-.15,b-.15,h+.27),(a-.15,b-.15,h+.37))
            strip(steel,(a-.62,b-.62,h+2.42),(a+.5,b+.5,h+2.57))
            for j in range(90):
                t=j*pi/45
                beam(steel,ring(t,a-.1,b-.1,h+.5),ring(t,a-.1,b-.1,h+2.35),.055)
            h+=2.6
        for j in range(rows):
            strip(seat,(a,b,h),(a,b,h+.52))
            strip('58606a',(a,b,h+.52),(a+.78,b+.78,h+.52))
            for m in range(0):
                t=pi*m/64;u=pi*(m+.92)/64
                if m%10:
                    c=['756965','41464d','b4ad99','737981','536377'][(m*17+j*7)%5]
                    quad(c,ring(t,a+.14,b+.14,h+.5),ring(t,a+.14,b+.14,h+1.14),ring(u,a+.14,b+.14,h+1.14),ring(u,a+.14,b+.14,h+.5))
            a+=.78;b+=.78;h+=.49
    h+=2.4
    inner=[(13,21),(14,22),(13,21),(17,25)][k]
    strip(fascia,(a,b,h-3),(a,b,h+1))
    strip(steel,(*inner,h+1.45),(*inner,h+2.22))
    strip(rim,(*inner,h+2.22),(a+.4,b+.4,h+.9))
    strip(steel,(a+.4,b+.4,h+.9),(a+.4,b+.4,h))
    for i in range(80):
        t=i*pi/40
        beam(steel,ring(t,a,b,h-.3),ring(t,*inner,h+1.38),.102)
        beam(steel,ring(t,a,b,h-1.7),ring(t,*inner,h+1.38),.067)
        if i%2==0:
            beam('fffdf0',ring(t,*inner,h+1.18),ring(t+.052,*inner,h+1.18),.17)
    for s in [-1,1]:
        # Vigas longitudinales y pasarelas
        if k in [0,3]:
            for i in range(18):
                y=(i-9)*2.6
                a0=Vector((s*19,y,h+1.75))
                a1=Vector((s*19,y+2.6,h+1.75))
                a2=Vector((s*19,y+1.3,h+3.25))
                beam(rim,a0,a1,.12);beam(steel,a0,a2,.09);beam(steel,a1,a2,.09)
                beam(steel,a2,a2+Vector((0,2.6,0)),.11)
    if k in [1,2]:
        for s in [-1,1]:
            for j in range(9):
                y=s*(21.5+j*.89)
                for i in range(-9,9):
                    x=i*1.65
                    def arc(x):return Vector((x,y,h+2.3+2.5*(1-(x/15)**2)))
                    beam(rim,arc(x),arc(x+1.65),.18)
                    quad('e7e3d8',arc(x),arc(x+1.65),arc(x+1.65)+Vector((0,.86,0)),arc(x)+Vector((0,.86,0)))
    for col,(v,f) in data.items():
        mesh=bpy.data.meshes.new(col);mesh.from_pydata(v,[],f);mesh.update()
        ob=bpy.data.objects.new('Tribuna_'+col,mesh);bpy.context.collection.objects.link(ob)
        mat=bpy.data.materials.new(col)
        mat.diffuse_color=[(int(col[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
        mat.roughness=.8;mesh.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,str(k)+'.glb'),export_format='GLB',export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=5)

