/* Vídeos automáticos (feitos com as fotos). Escrito pelo robô .github/robo/video-auto.mjs: não editar à mão. */
window.FC_VIDEOS_AUTO={};
/* põe o vídeo automático só em imóvel sem vídeo próprio */
window.fcVideoAuto=function(d,id){var M=window.FC_VIDEOS_AUTO,ok=function(u){return /^https:\/\//i.test(String(u||''))&&!/supabase\.co\/|res\.cloudinary\.com\/[^\/]+\/video\//i.test(String(u));};function um(i,k){if(i&&typeof i==='object'&&M[k]&&!ok(i.tourMp4)&&!ok(i.videoMp4)&&!i.video)i.tourMp4=M[k];}if(id)um(d,id);else if(d)Object.keys(d).forEach(function(k){um(d[k],k);});return d;};
