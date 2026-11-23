// Client copy of the field-ownership rules (server/src/rules.js). The server enforces them; this only greys out fields.
const T=/^(v\d+_\d+|vc\d+_\d+|v_obs|f[0-2][nfds]|q[0-3]|m_theory|d_start|d_end|cp[0-7]|ca[0-7]|sig_school)$/;
const C=/^(e\d+_\d+|e_com|e_at|e_on|e_name|a[1-4][0-5]c|rs[1-4]|sig_company|sig_learner_ok|sig_learner_ok_by|sig_learner_ok_on)$/;
export const owner=k=>T.test(k)?'teacher':C.test(k)?'company':'learner';
export const canWrite=(role,k)=>owner(k)===role;
// resize a picked image to a small transparent-background PNG for signatures
export function toSignature(file){
  return new Promise((ok,bad)=>{
    if(!file||!/^image\//.test(file.type))return bad(new Error('Choose an image file (PNG or JPG).'));
    if(file.size>5e6)return bad(new Error('The image is too large (max 5 MB).'));
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const k=Math.min(1,360/img.width,140/img.height),w=Math.max(1,Math.round(img.width*k)),h=Math.max(1,Math.round(img.height*k));
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
      x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);
      // make the white paper transparent so the signature sits cleanly on the certificate
      const d=x.getImageData(0,0,w,h),p=d.data;
      for(let i=0;i<p.length;i+=4){const l=(p[i]+p[i+1]+p[i+2])/3;if(l>225)p[i+3]=0;else if(l>170)p[i+3]=Math.round((225-l)/55*255)}
      x.putImageData(d,0,0);URL.revokeObjectURL(url);
      const out=c.toDataURL('image/png');
      out.length>78000?bad(new Error('The image is too detailed. Use a simpler signature photo.')):ok(out);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);bad(new Error('Could not read this image.'))};
    img.src=url;
  });
}
