import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { ObjectId } from 'mongodb';
import { createDetailsRouter } from '../routes/details.js';

const mid=new ObjectId('650000000000000000000001'),uid=new ObjectId('650000000000000000000002');
const movie={_id:mid,title:'Demo Movie',year:'2023',genre:['Drama']};
const user={_id:uid,name:'Demo User',movies:[{movieid:mid,rating:5,timestamp:1700000000}]};
const comment={_id:new ObjectId(),comment:'Sample',date:1700000000000};
// In-memory collection doubles; assertions verify the queries sent to MongoDB.
const cursor=records=>({sort:()=>cursor(records),limit:()=>cursor(records),toArray:async()=>records});
const db={collection(name){
  if(name==='movies')return {findOne:async q=>String(q._id)===String(mid)?movie:null,find:q=>{assert(q._id.$in.some(x=>String(x)===String(mid)));return cursor([movie])}};
  if(name==='users')return {findOne:async q=>String(q._id)===String(uid)?user:null,aggregate:p=>{assert.equal(String(p[0].$match['movies.movieid'].$in[0]),String(mid));assert(p.some(x=>x.$group?.average));return cursor([{average:5,count:1}])}};
  if(name==='comments')return {find:q=>{assert.equal(String(q.movie_id.$in[0]),String(mid));return cursor([comment])}};
  throw new Error('Unexpected collection');
}};
test('detail HTTP endpoints use the expected read queries and response shape',async t=>{
  const app=express();app.use('/details',createDetailsRouter(db));
  const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s))});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port+'/details';
  const fetchJson=async path=>{const r=await fetch(base+path);return [r.status,await r.json()]};
  const [mstatus,m]=await fetchJson('/movies/'+mid);
  assert.equal(mstatus,200);assert.equal(m.movie.title,'Demo Movie');assert.equal(m.averageRating,5);assert.equal(m.ratingCount,1);assert.equal(m.comments[0].comment,'Sample');
  const [ustatus,u]=await fetchJson('/users/'+uid);
  assert.equal(ustatus,200);assert.equal(u.user.name,'Demo User');assert.equal(u.topRatings[0].movie.title,'Demo Movie');assert.equal(u.averageRating,5);
  assert.equal((await fetchJson('/movies/invalid'))[0],400);
  assert.equal((await fetchJson('/users/650000000000000000000099'))[0],404);
});
