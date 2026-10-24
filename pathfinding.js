/* Search logic shared by the web demo and automated checks. */
(function () {
  'use strict';
  const {N, key, validate, neighbors} = window.GridMap;

/* ---------- thuật toán: trả về {found,path,cost,expanded_count,trace} ---------- */
function build(parent,t,e,trace){
  const path=[];let k=key(t[0],t[1]);
  while(k!==undefined){path.push([Math.floor(k/N),k%N]);k=parent.get(k);}
  path.reverse();
  return {found:true,path,cost:path.length-1,expanded_count:e,trace};
}
function bfs(g,s,t,recordTrace=true){
  validate(g,s,t);
  const trace=[],parent=new Map([[key(...s),undefined]]),q=[s];let h=0,e=0;
  while(h<q.length){
    const [r,c]=q[h++];e++;if(recordTrace)trace.push({cur:[r,c],type:'closed'});
    if(r===t[0]&&c===t[1]) return build(parent,t,e,trace);
    for(const [nr,nc] of neighbors(g,r,c)){
      if(parent.has(key(nr,nc))) continue;
      parent.set(key(nr,nc),key(r,c));q.push([nr,nc]);if(recordTrace)trace.push({cur:[nr,nc],type:'open'});
    }
  }
  return {found:false,path:[],cost:null,expanded_count:e,trace};
}
class Heap{ // min-heap theo phần tử [f,h,count,r,c]
  constructor(){this.a=[]}
  lt(x,y){return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}
  push(v){const a=this.a;a.push(v);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(this.lt(a[i],a[p])<0){[a[i],a[p]]=[a[p],a[i]];i=p}else break}}
  pop(){const a=this.a,top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;
    if(l<a.length&&this.lt(a[l],a[m])<0)m=l;if(r<a.length&&this.lt(a[r],a[m])<0)m=r;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m}}return top}
  get size(){return this.a.length}
}
function astar(g,s,t,recordTrace=true){
  validate(g,s,t);
  const H=(r,c)=>Math.abs(r-t[0])+Math.abs(c-t[1]);
  const trace=[],parent=new Map([[key(...s),undefined]]),best=new Map([[key(...s),0]]),closed=new Set();
  const pq=new Heap();let cnt=0,e=0;pq.push([H(...s),H(...s),cnt++,s[0],s[1]]);
  while(pq.size){
    const [f,,,r,c]=pq.pop(),k=key(r,c),gk=best.get(k);
    if(closed.has(k)||f!==gk+H(r,c)) continue; // bỏ bản ghi lỗi thời
    closed.add(k);e++;if(recordTrace)trace.push({cur:[r,c],type:'closed'});
    if(r===t[0]&&c===t[1]) return build(parent,t,e,trace);
    for(const [nr,nc] of neighbors(g,r,c)){
      const nk=key(nr,nc),ng=gk+1;
      if(best.has(nk)&&best.get(nk)<=ng) continue;
      best.set(nk,ng);parent.set(nk,k);const h=H(nr,nc);
      pq.push([ng+h,h,cnt++,nr,nc]);if(recordTrace)trace.push({cur:[nr,nc],type:'open'});
    }
  }
  return {found:false,path:[],cost:null,expanded_count:e,trace};
}

  window.Pathfinding = { N, key, astar, bfs };
})();
