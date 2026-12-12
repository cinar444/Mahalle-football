const http=require('http'),fs=require('fs'),path=require('path'),WebSocket=require('ws');
const root=path.join(__dirname,'public');
const server=http.createServer((req,res)=>{let f=req.url==='/'?'index.html':decodeURIComponent(req.url.slice(1));let p=path.join(root,f);if(!p.startsWith(root)){res.writeHead(403);return res.end()}fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});res.end(d)})});
const wss=new WebSocket.Server({server}),rooms=new Map();
wss.on('connection',ws=>{ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
 if(m.type==='join'){const id=String(m.room||'').replace(/[^A-Z0-9_-]/gi,'').slice(0,16);if(!id)return;let r=rooms.get(id);if(!r){r={clients:[]};rooms.set(id,r)}if(r.clients.length>=2){ws.send(JSON.stringify({type:'full'}));return}ws.room=id;ws.side=r.clients.length;r.clients.push(ws);ws.send(JSON.stringify({type:'joined',room:id,side:ws.side}));if(r.clients.length===1)ws.send(JSON.stringify({type:'waiting',room:id}));else for(const c of r.clients)if(c.readyState===1)c.send(JSON.stringify({type:'ready',room:id}));return}
 const r=rooms.get(ws.room);if(!r)return;
 if(ws.side===1&&m.type==='input'){const host=r.clients[0];if(host&&host.readyState===1)host.send(JSON.stringify(m))}
 if(ws.side===0&&m.type==='state'){const guest=r.clients[1];if(guest&&guest.readyState===1)guest.send(JSON.stringify(m))}
 });
 ws.on('close',()=>{const r=rooms.get(ws.room);if(!r)return;r.clients=r.clients.filter(c=>c!==ws);for(const c of r.clients)if(c.readyState===1)c.send(JSON.stringify({type:'waiting',room:ws.room}));if(!r.clients.length)rooms.delete(ws.room)});
});
server.listen(process.env.PORT||3000,()=>console.log('Mahalle Maçı online sunucusu port '+(process.env.PORT||3000)));
