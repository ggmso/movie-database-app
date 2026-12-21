// Fictional records created for the portfolio demo. No student or dataset user data.
const id = n => n.toString(16).padStart(24, '0');
const titles = [
  ['The Quiet Meridian',2024,['Drama','Mystery']],
  ['Beyond the Harbor',2022,['Adventure','Drama']],
  ['A Thousand Small Lights',2023,['Romance','Drama']],
  ['Signal in the Snow',2025,['Sci-Fi','Thriller']],
  ['The Last Postcard',2021,['Comedy','Romance']],
  ['Midnight Atlas',2024,['Adventure','Fantasy']],
  ['Paper Satellites',2020,['Sci-Fi','Drama']],
  ['A Table for Two',2023,['Comedy','Drama']]
];
const userData = [
  ['Alex Morgan',29,'F','Educator',[[1,5],[2,4],[4,5],[6,3],[8,4]]],
  ['Sam Rivera',33,'M','Designer',[[1,4],[3,5],[5,4],[6,5]]],
  ['Robin Ellis',41,'M','Engineer',[[2,5],[3,4],[4,4],[7,5]]],
  ['Jamie Quinn',25,'F','Student',[[1,5],[5,5],[7,3],[8,5]]]
];
export function createDemo() {
  const movies = titles.map(([title,year,genre],i)=>({_id:id(i+1),title,year:String(year),genre,genres:genre.join('|')}));
  let users = userData.map(([name,age,gender,occupation,ratings],i)=>({_id:id(101+i),name,age,gender,occupation,movies:ratings.map(([movieid,rating],j)=>({movieid:id(movieid),rating,timestamp:1768000000+j*86400}))}));
  const comments = [
    {_id:id(201),movie_id:id(1),comment:'A thoughtful story with a beautifully restrained ending.',date:1768000000000},
    {_id:id(202),movie_id:id(1),comment:'The soundtrack and quiet performances made this a memorable watch.',date:1768100000000},
    {_id:id(203),movie_id:id(4),comment:'A compelling mystery with an unexpected final act.',date:1768200000000},
    {_id:id(204),movie_id:id(6),comment:'Inventive world-building and an enjoyable adventure.',date:1768300000000}
  ];
  const stats = movieId => {
    const ratings = users.flatMap(u=>u.movies).filter(r=>r.movieid===movieId).map(r=>r.rating);
    return {averageRating:ratings.length?ratings.reduce((a,b)=>a+b,0)/ratings.length:null,ratingCount:ratings.length,fiveStars:ratings.filter(x=>x===5).length};
  };
  return async (url, options={}) => {
    if (url==='/movies') return movies;
    if (url==='/users') return users;
    if (url==='/movies/higher/10') return movies.map(m=>({info:[m],avg_rating:stats(m._id).averageRating})).filter(r=>r.avg_rating!==null).sort((a,b)=>b.avg_rating-a.avg_rating);
    if (url==='/movies/ratings/des') return movies.map(m=>({info:[m],rating_counter:stats(m._id).ratingCount})).sort((a,b)=>b.rating_counter-a.rating_counter);
    if (url==='/movies/star') return movies.map(m=>({info:[m],nmr_of_5stars:stats(m._id).fiveStars})).filter(r=>r.nmr_of_5stars>0).sort((a,b)=>b.nmr_of_5stars-a.nmr_of_5stars);
    const parts=url.split('/').filter(Boolean), key=parts.at(-1);
    if (parts[0]==='details' && parts[1]==='movies') {
      const movie=movies.find(m=>m._id===key); if (!movie) throw new Error('Movie not found.');
      return {movie,...stats(key),comments:comments.filter(c=>c.movie_id===key)};
    }
    if (parts[0]==='details' && parts[1]==='users') {
      const user=users.find(u=>u._id===key); if (!user) throw new Error('User not found.');
      const {movies:ratings,...profile}=user;
      return {user:profile,ratingCount:ratings.length,averageRating:ratings.reduce((sum,r)=>sum+r.rating,0)/ratings.length,
        topRatings:[...ratings].sort((a,b)=>b.rating-a.rating).slice(0,5).map(r=>({movie:movies.find(m=>m._id===r.movieid),movieId:r.movieid,rating:r.rating,timestamp:r.timestamp}))};
    }
    if (parts[0]==='users' && options.method==='DELETE') {
      const before=users.length;users=users.filter(u=>u._id!==key);return {deletedCount:before-users.length};
    }
    throw new Error('Unknown demo route.');
  };
}
