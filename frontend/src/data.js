export const recordId = value => String(value?._id?.$oid ?? value?._id ?? value?.$oid ?? (typeof value === 'string' ? value : ''));
export function genres(movie) {
  if (Array.isArray(movie?.genre)) return movie.genre.filter(Boolean);
  if (Array.isArray(movie?.genres)) return movie.genres.filter(Boolean);
  return String(movie?.genres ?? movie?.genre ?? '').split('|').map(s=>s.trim()).filter(Boolean);
}
export function formatRating(n) { return n===null || n===undefined || !Number.isFinite(Number(n)) ? '—' : Number(n).toFixed(1); }
export function formatDate(value) {
  if (value==null) return '—';
  let d=value?.$date??value;
  if (typeof d==='number' || /^\d+$/.test(String(d))) { const n=Number(d);d=n<1e12?n*1000:n; }
  const date=new Date(d);return Number.isNaN(date.getTime())?'—':new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'}).format(date);
}
export function filterMovies(movies,query,genre) {
  return movies.filter(m=>(!query||[m.title,m.year,...genres(m)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))&&(!genre||genres(m).includes(genre)));
}
export async function apiRequest(path,options={}) {
  const response=await fetch('/api'+path,{...options,headers:{Accept:'application/json',...options.headers}});
  let result; try { result=await response.json(); } catch { throw new Error('Local API did not return JSON. Check the backend connection.'); }
  if (!response.ok) throw new Error(result?.error||`Request failed (${response.status}).`);
  if (typeof result==='string') throw new Error(result);
  return result;
}
