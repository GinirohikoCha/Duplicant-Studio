using UnityEngine;
using UnityEngine.UI;
namespace OniStudio {
    // A resolution-independent, clipped-corner button. The grid and contact shadow
    // are drawn in the same pass as the preview chamber.
    public sealed class Plate : MaskableGraphic {
        internal bool chamber, selected;
        protected override void OnPopulateMesh(VertexHelper mesh){
            mesh.Clear();
            var r=rectTransform.rect;
            float w=r.width,h=r.height;
            int V(float x,float y,Color32 tint){
                int n=mesh.currentVertCount;
                mesh.AddVert(new Vector3(x+r.x,y+r.y,0),tint,Vector2.zero);
                return n;
            }
            void Quad(float x,float y,float width,float height,Color32 c){
                int i=V(x,y,c);V(x,y+height,c);V(x+width,y+height,c);V(x+width,y,c);
                mesh.AddTriangle(i,i+1,i+2);mesh.AddTriangle(i,i+2,i+3);
            }
            void Layer(float d,Color c,Color top){
                float cut=Mathf.Min(8f,Mathf.Min(w,h)*.15f);
                int i=V(d+cut,d,c);V(d,d+cut,c);V(d,h-d-cut,top);V(d+cut,h-d,top);
                V(w-d-cut,h-d,top);V(w-d,h-d-cut,top);V(w-d,d+cut,c);V(w-d-cut,d,c);
                for(int j=1;j<7;j++)mesh.AddTriangle(i,i+j,i+j+1);
            }
            var edge=selected?new Color32(106,249,212,255):new Color32(12,16,25,255);
            Layer(0,edge,edge);
            Layer(1.6f,selected?edge:new Color32(28,37,49,255),selected?edge:Color.Lerp(color,Color.white,.38f));
            Layer(3.2f,Color.Lerp(color,Color.black,.18f),Color.Lerp(color,Color.white,.055f));
            if(chamber){
                int center=V(w*.5f,h*.51f,new Color32(156,240,244,255));
                for(int k=0;k<=60;k++){
                    float a=2*Mathf.PI*k/60;
                    int idx=V(w*(.5f+.49f*Mathf.Cos(a)),h*(.51f+.485f*Mathf.Sin(a)),new Color32(90,197,221,0));
                    if(k>0)mesh.AddTriangle(center,idx,idx-1);
                }
                Color32 line=new Color32(196,251,255,27);
                for(int j=1;j<24;j++)Quad(w*j/24f,6,.8f,h-12,line);
                for(int j=1;j<30;j++)Quad(6,h*j/30f,w-12,.8f,line);
                int mid=V(w*.5f,127,new Color32(7,28,50,175));
                for(int k=0;k<=40;k++){
                    float a=2*Mathf.PI*k/40;
                    int idx=V(w*.5f+97*Mathf.Cos(a),127+11*Mathf.Sin(a),new Color32(7,28,50,64));
                    if(k>0)mesh.AddTriangle(mid,idx,idx-1);
                }
            }
            if(selected){
                var ink=new Color32(19,43,54,255);
                Quad(w-26,h-25,22,21,edge);
                for(int j=0;j<6;j++)Quad(w-23+j,h-15-j,3,3,ink);
                for(int j=0;j<11;j++)Quad(w-18+j,h-20+j,3,3,ink);
            }
        }
    }
}
