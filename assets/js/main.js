(function(){
  // copy buttons
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var v=b.getAttribute('data-copy'), old=b.innerHTML, done=function(){b.innerHTML=b.classList.contains('copy')?'Copied':'Copied '+v;setTimeout(function(){b.innerHTML=old},1800)};
      try{navigator.clipboard.writeText(v).then(done,function(){b.title=v;done()})}catch(e){b.title=v;done()}
    });
  });
  // carousel
  var t=document.getElementById('track');
  function step(d){var c=t.querySelector('.card');t.scrollBy({left:d*(c.offsetWidth+20),behavior:'smooth'})}
  document.getElementById('prev').onclick=function(){step(-1)};
  document.getElementById('next').onclick=function(){step(1)};

  // generative monochrome art
  function rng(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
  var art={
    shield:function(g,w,h){
      var cx=w*.5,cy=h*.52,R=Math.min(w,h)*.42;
      g.strokeStyle='rgba(245,245,245,.16)';g.lineWidth=1;
      for(var i=1;i<=5;i++){g.beginPath();g.arc(cx,cy,R*i/5,0,7);g.stroke()}
      for(var a=0;a<12;a++){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a*Math.PI/6)*R,cy+Math.sin(a*Math.PI/6)*R);g.stroke()}
      var grd=g.createRadialGradient(cx,cy,0,cx,cy,R);grd.addColorStop(0,'rgba(245,245,245,.18)');grd.addColorStop(1,'rgba(245,245,245,0)');
      g.fillStyle=grd;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,-1.2,-.35);g.closePath();g.fill();
      var r=rng(7);for(var k=0;k<46;k++){var an=r()*7,d=R*(.15+r()*.85),x=cx+Math.cos(an)*d,y=cy+Math.sin(an)*d,hot=r()>.82;g.fillStyle=hot?'#f5f5f5':'rgba(166,166,166,.7)';g.beginPath();g.arc(x,y,hot?3.2:1.8,0,7);g.fill();if(hot){g.strokeStyle='rgba(245,245,245,.5)';g.beginPath();g.arc(x,y,8,0,7);g.stroke()}}
      // shield glyph
      var s=R*.34;g.save();g.translate(cx,cy);g.fillStyle='#121212';g.strokeStyle='#f5f5f5';g.lineWidth=2;
      g.beginPath();g.moveTo(0,-s);g.lineTo(s*.8,-s*.62);g.lineTo(s*.72,s*.15);g.quadraticCurveTo(s*.5,s*.75,0,s);g.quadraticCurveTo(-s*.5,s*.75,-s*.72,s*.15);g.lineTo(-s*.8,-s*.62);g.closePath();g.fill();g.stroke();
      g.font='600 '+Math.round(s*.36)+'px "Fira Code",monospace';g.fillStyle='#f5f5f5';g.textAlign='center';g.textBaseline='middle';g.fillText('0.87',0,-s*.05);
      g.font='500 '+Math.round(s*.17)+'px "Fira Code",monospace';g.fillStyle='#a6a6a6';g.fillText('RISK',0,s*.35);g.restore();
      g.font='500 11px "Fira Code",monospace';g.fillStyle='#a6a6a6';g.textAlign='left';g.fillText('upi://pay?pa=…  flagged',14,22);
    },
    dna:function(g,w,h){
      var n=26,amp=h*.3,cy=h*.5;
      for(var i=0;i<=n;i++){var x=w*.06+i*(w*.88/n),p=i*.48,y1=cy+Math.sin(p)*amp,y2=cy-Math.sin(p)*amp,z=Math.cos(p);
        g.strokeStyle='rgba(245,245,245,'+(.12+.25*Math.abs(z))+')';g.lineWidth=1;g.beginPath();g.moveTo(x,y1);g.lineTo(x,y2);g.stroke();
        g.fillStyle=z>0?'#f5f5f5':'#6b6b6b';g.beginPath();g.arc(x,y1,z>0?4:2.6,0,7);g.fill();
        g.fillStyle=z>0?'#6b6b6b':'#f5f5f5';g.beginPath();g.arc(x,y2,z>0?2.6:4,0,7);g.fill();}
      g.font='500 11px "Fira Code",monospace';g.fillStyle='#a6a6a6';g.fillText('ATG GCT TAC CGA  →  LifeOS',14,22);
      g.fillText('role: admin · scope: genomics:read',14,h-16);
    },
    courts:function(g,w,h){
      var cols=30,rows=20,pad=22,dx=(w-pad*2)/(cols-1),dy=(h-pad*2-14)/(rows-1),r=rng(42);
      for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){var on=r()>.12;g.fillStyle=on?'rgba(245,245,245,'+(.35+r()*.6)+')':'rgba(245,245,245,.1)';g.beginPath();g.arc(pad+x*dx,pad+14+y*dy,on?2.2:1.6,0,7);g.fill()}
      g.font='500 11px "Fira Code",monospace';g.fillStyle='#a6a6a6';g.fillText('600 district courts',pad-6,16);
    },
    pause:function(g,w,h){
      var ph=h*.86,pw=ph*.5,x=(w-pw)/2,y=(h-ph)/2,r=18;
      g.strokeStyle='rgba(245,245,245,.55)';g.lineWidth=1.5;g.fillStyle='#161616';
      g.beginPath();g.moveTo(x+r,y);g.arcTo(x+pw,y,x+pw,y+ph,r);g.arcTo(x+pw,y+ph,x,y+ph,r);g.arcTo(x,y+ph,x,y,r);g.arcTo(x,y,x+pw,y,r);g.closePath();g.fill();g.stroke();
      var fs=Math.max(9,pw*.075);g.fillStyle='#f5f5f5';g.font='600 '+(fs*2.2)+'px "Fira Code",monospace';g.fillText('12:00',x+pw*.12,y+ph*.2);
      g.font='400 '+fs+'px "Fira Code",monospace';g.fillStyle='#a6a6a6';g.fillText('focus · 2h 10m saved',x+pw*.12,y+ph*.27);
      ['phone','messages','camera','maps','music','notes'].forEach(function(t,i){g.fillStyle=i===2?'#f5f5f5':'#cfcfcf';g.font='400 '+(fs*1.35)+'px "Open Sans",sans-serif';g.fillText(t,x+pw*.12,y+ph*(.42+i*.075))});
      g.fillStyle='rgba(245,245,245,.35)';g.fillRect(x+pw*.38,y+ph*.95,pw*.24,2);
    },
    graph:function(g,w,h){
      var r=rng(11),pts=[];for(var i=0;i<22;i++)pts.push([w*(.1+r()*.8),h*(.12+r()*.76),r()]);
      g.strokeStyle='rgba(245,245,245,.18)';g.lineWidth=1;
      pts.forEach(function(p,i){pts.forEach(function(q,j){if(j>i&&Math.hypot(p[0]-q[0],p[1]-q[1])<w*.26){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}})});
      pts.forEach(function(p){var big=p[2]>.75;g.fillStyle=big?'#f5f5f5':'#8a8a8a';g.beginPath();g.arc(p[0],p[1],big?6:3,0,7);g.fill()});
      g.font='500 11px "Fira Code",monospace';g.fillStyle='#a6a6a6';g.fillText('communities',12,20);
    },
    portrait:function(g,w,h){
      var grd=g.createLinearGradient(0,0,w,h);grd.addColorStop(0,'#2a2a2a');grd.addColorStop(1,'#141414');g.fillStyle=grd;g.fillRect(0,0,w,h);
      g.font='400 12px "Fira Code",monospace';g.fillStyle='rgba(245,245,245,.12)';
      var lines=['const rohan = {','  stack: ["React","Python","Java"],','  now: "LifeOS @ Chiranjiv",','  built: ["ScamShield","MILO"],','  shipped: 300,','  courts: 600,','};','','git commit -m "ship it"','docker compose up -d','POST /api/orders 201','GET  /api/track  200','keycloak: role=admin ✓'];
      for(var y=28,i=0;y<h;y+=19,i++)g.fillText(lines[i%lines.length],16,y);
    }
  };
  function draw(c){var k=c.getAttribute('data-art');if(!art[k])return;var b=c.getBoundingClientRect(),d=window.devicePixelRatio||1,w=Math.max(1,b.width),h=Math.max(1,b.height);c.width=w*d;c.height=h*d;var g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);art[k](g,w,h)}
  function all(){document.querySelectorAll('canvas[data-art]').forEach(draw)}
  all();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);
  var to;window.addEventListener('resize',function(){clearTimeout(to);to=setTimeout(all,150)});
})();
