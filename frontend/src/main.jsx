import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createDemo } from './demo.js';
import { apiRequest, recordId, genres, filterMovies, formatRating, formatDate } from './data.js';
import './style.css';

const demoRequest=createDemo();
const navigate=path=>{window.location.hash=path};
const location=()=>window.location.hash.slice(1)||'/movies';
function useRoute() {
  const [route,setRoute]=useState(location);
  useEffect(()=>{const update=()=>setRoute(location());window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
  return route;
}
function useLoad(request,path) {
  const [state,setState]=useState({data:null,error:null,loading:true});
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{let active=true;const controller=new AbortController();setState({data:null,error:null,loading:true});
    request(path,{signal:controller.signal}).then(data=>{if(active)setState({data,error:null,loading:false})}).catch(e=>{if(active)setState({data:null,error:e.message,loading:false})});
    return()=>{active=false;controller.abort()};
  },[request,path,attempt]);
  return {...state,retry:()=>setAttempt(x=>x+1)};
}
function Status({state,children}) {
  if(state.loading)return <div className="notice" role="status">Loading…</div>;
  if(state.error)return <div className="notice error" role="alert"><strong>Unable to load data</strong><p>{state.error}</p><button onClick={state.retry}>Try again</button></div>;
  return children(state.data);
}
function Empty({children}) {return <p className="notice">{children}</p>}
function MovieArt({movie}) {
  const title=movie?.title||'Movie';const initials=title.split(/\s+/).filter(w=>!/^(a|an|the|of|in|for|to|and)$/i.test(w)).slice(0,2).map(s=>s[0]).join('').toUpperCase() || title.slice(0,1).toUpperCase();
  return <div className="movie-art" data-genre={genres(movie)[0]||'Other'} aria-hidden="true"><div className="film-edges"></div><span className="movie-initials">{initials}</span></div>
}
function MovieCard({movie,rating,date}) {
  return <article className="movie-card"><MovieArt movie={movie}/><div className="card-content"><div className="eyebrow">{genres(movie).join(' · ')||'Unclassified'}</div><h2>{movie.title||'Untitled movie'}</h2><p className="subtle">{movie.year||'Year unknown'}{rating!==undefined&&<span className="rating"> · ★ {formatRating(rating)}</span>}</p>{date&&<p className="subtle">{formatDate(date)}</p>}{recordId(movie)&&<a className="card-link" href={'#/movies/'+encodeURIComponent(recordId(movie))}>View movie <span aria-hidden="true">→</span></a>}</div></article>
}
function Avatar({user}) {return <div className="avatar" aria-hidden="true">{(user?.name||'User').split(/\s+/).slice(0,2).map(s=>s[0]).join('')}</div>}
function UserCard({user}) {return <article className="user-card"><Avatar user={user}/><h2>{user.name||'Unnamed user'}</h2><p className="subtle">{user.occupation||'Occupation unknown'}</p><dl className="metadata"><div><dt>Age</dt><dd>{user.age??'—'}</dd></div><div><dt>Gender</dt><dd>{user.gender||'—'}</dd></div></dl><a className="card-link" href={'#/users/'+encodeURIComponent(recordId(user))}>View profile <span aria-hidden="true">→</span></a></article>}
function Movies({request}) {
  const state=useLoad(request,'/movies');const [query,setQuery]=useState(''),[genre,setGenre]=useState('');
  return <><header className="page-head"><div className="eyebrow">Catalogue</div><h1>Movies</h1><p>Explore titles, genres, ratings and comments.</p></header><Status state={state}>{data=>{
    if(!Array.isArray(data))return <Empty>Unexpected catalogue response.</Empty>;
    const options=[...new Set(data.flatMap(genres))].sort();
    const matches=filterMovies(data,query,genre);
    return <><div className="filters"><label><span>Search movies</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Title, genre or year"/></label><label><span>Genre</span><select value={genre} onChange={e=>setGenre(e.target.value)}><option value="">All genres</option>{options.map(g=><option key={g}>{g}</option>)}</select></label></div><p className="result-count">{matches.length} of {data.length} loaded movies</p>{matches.length?<div className="movie-grid">{matches.map(m=><MovieCard key={recordId(m)} movie={m}/>)}</div>:<Empty>No movies match your search.</Empty>}</>
  }}</Status></>
}
function Users({request}) {
  const state=useLoad(request,'/users');const [query,setQuery]=useState('');
  return <><header className="page-head"><div className="eyebrow">Community</div><h1>Users</h1><p>Browse profiles and their movie ratings.</p></header><Status state={state}>{data=>{
    if(!Array.isArray(data))return <Empty>Unexpected users response.</Empty>;
    const matches=data.filter(u=>[u.name,u.occupation].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
    return <><div className="filters"><label><span>Search users</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name or occupation"/></label></div><p className="result-count">{matches.length} of {data.length} loaded users</p>{matches.length?<div className="user-grid">{matches.map(u=><UserCard key={recordId(u)} user={u}/>)}</div>:<Empty>No matching users.</Empty>}</>
  }}</Status></>
}
function MovieDetail({request,id}) {
  const state=useLoad(request,'/details/movies/'+encodeURIComponent(id));
  return <><a className="back" href="#/movies">← All movies</a><Status state={state}>{data=><><section className="detail"><MovieArt movie={data.movie}/><div><div className="eyebrow">{genres(data.movie).join(' · ')}</div><h1>{data.movie.title}</h1><p className="subtle">Released {data.movie.year??'—'}</p><div className="metric-row"><div><small>Average rating</small><strong>★ {formatRating(data.averageRating)}<small> / 5</small></strong></div><div><small>Ratings</small><strong>{data.ratingCount??0}</strong></div></div></div></section><section className="section"><h2>Comments</h2>{data.comments?.length?<div className="comments">{data.comments.map((c,i)=><article key={recordId(c)||i}><p>{c.comment||'No text'}</p><time>{formatDate(c.date)}</time></article>)}</div>:<Empty>No comments yet.</Empty>}</section></>}</Status></>
}
function UserDetail({request,id,mode}) {
  const state=useLoad(request,'/details/users/'+encodeURIComponent(id));const [deleting,setDeleting]=useState(false),[error,setError]=useState(null);
  async function remove() {
    if(!window.confirm(mode==='demo'?'Delete this fictional demo user until the page is reloaded?':'Permanently delete this user from your local test database?'))return;
    setDeleting(true);setError(null);
    try {const result=await request('/users/'+encodeURIComponent(id),{method:'DELETE'});if(result.deletedCount!==1)throw new Error('No user was deleted.');navigate('/users');}
    catch(e){setError(e.message);setDeleting(false);}
  }
  return <><a className="back" href="#/users">← All users</a><Status state={state}>{data=><><section className="detail profile"><Avatar user={data.user}/><div><div className="eyebrow">User profile</div><h1>{data.user.name}</h1><p className="subtle">{data.user.occupation||'—'} · Age {data.user.age??'—'} · Gender {data.user.gender||'—'}</p><div className="metric-row"><div><small>Average rating</small><strong>★ {formatRating(data.averageRating)}</strong></div><div><small>Ratings</small><strong>{data.ratingCount??0}</strong></div></div><button className="danger" disabled={deleting} onClick={remove}>{deleting?'Deleting…':'Delete user'}</button>{error&&<p role="alert" className="error">{error}</p>}</div></section><section className="section"><h2>Top ratings</h2>{data.topRatings?.length?<div className="movie-grid">{data.topRatings.map((r,i)=>r.movie?<MovieCard key={i} movie={r.movie} rating={r.rating} date={r.timestamp}/>:<article className="user-card" key={i}><h2>Movie unavailable</h2><p>★ {formatRating(r.rating)}</p><p>{formatDate(r.timestamp)}</p></article>)}</div>:<Empty>No movie ratings yet.</Empty>}</section></>}</Status></>
}
const rankingTypes={average:{label:'Average rating',path:'/movies/higher/10',key:'avg_rating'},count:{label:'Most rated',path:'/movies/ratings/des',key:'rating_counter'},stars:{label:'Five-star ratings',path:'/movies/star',key:'nmr_of_5stars'}};
function Rankings({request}) {
  const [kind,setKind]=useState('average'),type=rankingTypes[kind],state=useLoad(request,type.path);
  return <><header className="page-head"><div className="eyebrow">Database analytics</div><h1>Rankings</h1><p>Explore the MongoDB aggregation results.</p></header><div className="ranking-switch">{Object.entries(rankingTypes).map(([k,v])=><button key={k} className={kind===k?'active':''} onClick={()=>setKind(k)}>{v.label}</button>)}</div><Status state={state}>{data=>Array.isArray(data)&&data.length?<div className="ranking-table"><table><thead><tr><th>Title</th><th>Year</th><th>{type.label}</th></tr></thead><tbody>{data.slice(0,50).map((r,i)=><tr key={i}><td><span className="rank">{i+1}</span> {r.info?.[0]?.title||'Unknown title'}</td><td>{r.info?.[0]?.year||'—'}</td><td>{kind==='average'?formatRating(r[type.key]):r[type.key]??'—'}</td></tr>)}</tbody></table></div>:<Empty>No ranking results.</Empty>}</Status></>
}
function App() {
  const route=useRoute(),[mode,setMode]=useState('demo');
  const request=mode==='demo'?demoRequest:apiRequest;
  const [section,id]=route.split('/').filter(Boolean);
  function changeMode(e){setMode(e.target.value);navigate('/movies')}
  return <><header className="topbar"><div className="top-inner"><a className="brand" href="#/movies"><span className="brand-mark" aria-hidden="true">▦</span><span>Movie Database</span></a><nav aria-label="Main navigation">{[['movies','Movies'],['users','Users'],['rankings','Rankings']].map(([key,label])=><a key={key} href={'#/'+key} aria-current={section===key?'page':undefined}>{label}</a>)}</nav><label className="mode"><span>Data source</span><select value={mode} onChange={changeMode}><option value="demo">Demo data</option><option value="api">Local API</option></select></label></div></header><main><div className="mode-note"><span className={'dot '+mode}></span>{mode==='demo'?'Fictitious demo records · No database required':'Local API · Use only a disposable test database'}</div>{section==='movies'?(id?<MovieDetail key={route+mode} request={request} id={id}/>:<Movies key={mode} request={request}/>):section==='users'?(id?<UserDetail key={route+mode} request={request} id={id} mode={mode}/>:<Users key={mode} request={request}/>):section==='rankings'?<Rankings key={mode} request={request}/>:<Empty>Page not found. <a href="#/movies">Browse movies</a>.</Empty>}</main><footer>ADAD · Iscte · 2023–2024 academic project <span>Frontend reconstructed in 2026</span></footer></>
}
createRoot(document.getElementById('root')).render(<App/>);
