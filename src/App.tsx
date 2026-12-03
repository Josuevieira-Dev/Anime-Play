import {useEffect,useMemo,useRef,useState} from 'react';
import Hls from 'hls.js';
import {Search,Heart,Play,Compass,House,Clapperboard,ExternalLink,X,ArrowLeft,Maximize2} from 'lucide-react';

type Anime={id:number;title:{romaji:string;english?:string};description?:string;coverImage:{large:string};bannerImage?:string;genres:string[];averageScore?:number;episodes?:number;seasonYear?:number};
const query='query($page:Int,$perPage:Int){Page(page:$page,perPage:$perPage){media(type:ANIME,sort:POPULARITY_DESC,isAdult:false){id title{romaji english} description(asHtml:false) coverImage{large} bannerImage genres averageScore episodes seasonYear}}}';
const services=[{name:'Crunchyroll',url:'https://www.crunchyroll.com/pt-br/'},{name:'Netflix',url:'https://www.netflix.com/browse/genre/7424'},{name:'Prime Video',url:'https://www.primevideo.com/'}];

export default function App(){
 const [items,setItems]=useState<Anime[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[search,setSearch]=useState(''),[tab,setTab]=useState('home'),[selected,setSelected]=useState<Anime|null>(null),[favorites,setFavorites]=useState<number[]>(()=>{try{return JSON.parse(localStorage.getItem('animeplay:favs')||'[]')}catch{return[]}});
 const [playerOpen,setPlayerOpen]=useState(false),[videoUrl,setVideoUrl]=useState(''),[playingUrl,setPlayingUrl]=useState(''),[playerError,setPlayerError]=useState('');
 const videoRef=useRef<HTMLVideoElement>(null);
 useEffect(()=>{localStorage.setItem('animeplay:favs',JSON.stringify(favorites))},[favorites]);
 useEffect(()=>{const controller=new AbortController();fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({query,variables:{page:1,perPage:48}}),signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Falha ao consultar o catálogo.');return r.json()}).then(d=>setItems(d.data.Page.media)).catch(e=>{if(e.name!=='AbortError')setError(e.message)}).finally(()=>setLoading(false));return()=>controller.abort()},[]);
 useEffect(()=>{
  const video=videoRef.current;if(!video||!playingUrl)return;
  setPlayerError('');
  const isHls=/\.m3u8($|\?)/i.test(playingUrl);
  let hls:Hls|null=null;
  if(isHls&&Hls.isSupported()){hls=new Hls({enableWorker:true});hls.loadSource(playingUrl);hls.attachMedia(video);hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)setPlayerError('Não foi possível carregar este vídeo. Verifique o link e a disponibilidade da fonte.')})}
  else if(isHls&&video.canPlayType('application/vnd.apple.mpegurl'))video.src=playingUrl;
  else if(!isHls)video.src=playingUrl;
  else setPlayerError('Este aparelho não oferece suporte à reprodução HLS neste navegador.');
  return()=>{hls?.destroy();video.pause();video.removeAttribute('src');video.load()};
 },[playingUrl]);
 const filtered=useMemo(()=>items.filter(a=>(a.title.english||a.title.romaji).toLowerCase().includes(search.toLowerCase())||a.genres.some(g=>g.toLowerCase().includes(search.toLowerCase()))),[items,search]);
 const shown=tab==='favorites'?filtered.filter(a=>favorites.includes(a.id)):filtered,feature=items[0];
 const toggle=(id:number)=>setFavorites(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
 const open=(url:string)=>window.open(url,'_blank','noopener,noreferrer');
 const startPlayback=()=>{const value=videoUrl.trim();try{const parsed=new URL(value);if(parsed.protocol!=='https:'){setPlayerError('Por segurança, informe um endereço HTTPS.');return}if(!/\.(mp4|webm|m3u8)($|\?)/i.test(parsed.pathname+parsed.search)){setPlayerError('Use um link direto de vídeo MP4, WebM ou M3U8.');return}setPlayerError('');setPlayingUrl(parsed.href)}catch{setPlayerError('Informe um link de vídeo válido.')}};
 const closePlayer=()=>{setPlayerOpen(false);setPlayingUrl('');setPlayerError('')};
 return <div className="app">
  <header><div className="brand"><span><Clapperboard/></span>ANIME<b>PLAY</b></div>
   <nav><button onClick={()=>setTab('home')} className={tab==='home'?'active':''}><House/><span>Início</span></button><button onClick={()=>setTab('explore')} className={tab==='explore'?'active':''}><Compass/><span>Explorar</span></button><button onClick={()=>setTab('favorites')} className={tab==='favorites'?'active':''}><Heart/><span>Minha lista</span></button></nav>
   <label className="search"><Search/><input aria-label="Buscar anime" placeholder="Buscar anime ou gênero" value={search} onChange={e=>setSearch(e.target.value)}/></label>
  </header>
  {tab==='home'&&feature&&!search&&<section className="hero" style={{backgroundImage:'linear-gradient(90deg,#090b12 3%,#090b12dd 45%,transparent),linear-gradient(0deg,#090b12,transparent 60%),url('+(feature?.bannerImage||feature?.coverImage.large)+')'}}><div><small>DESTAQUE DO CATÁLOGO</small><h1>{feature.title.english||feature.title.romaji}</h1><p>★ {feature.averageScore?(feature.averageScore/10).toFixed(1):'—'}　{feature.seasonYear||''}　{feature.episodes||'—'} episódios</p><p className="desc">{(feature.description||'Explore informações e disponibilidade deste anime em serviços oficiais.').replace(/<[^>]*>/g,'').slice(0,230)}...</p><button className="primary" onClick={()=>setSelected(feature)}><Play fill="currentColor"/> Ver detalhes</button></div></section>}
  <main><div className="heading"><div><small>{tab==='favorites'?'SUA SELEÇÃO':'CATÁLOGO DE ANIMES'}</small><h2>{tab==='favorites'?'Minha lista':tab==='explore'?'Explore animes':'Animes populares'}</h2></div><span>{shown.length} títulos</span></div>
   {loading&&<p className="message">Carregando catálogo…</p>}{error&&<p className="message">{error} Verifique a conexão e recarregue.</p>}
   <div className="grid">{shown.map(a=><article key={a.id}><button className="poster" onClick={()=>setSelected(a)} aria-label={'Ver '+(a.title.english||a.title.romaji)}><img loading="lazy" src={a.coverImage.large} alt={a.title.english||a.title.romaji}/><i>★ {a.averageScore?(a.averageScore/10).toFixed(1):'—'}</i></button><div className="cardline"><button className="title" onClick={()=>setSelected(a)}>{a.title.english||a.title.romaji}</button><button aria-label="Favoritar" className={favorites.includes(a.id)?'heart saved':'heart'} onClick={()=>toggle(a.id)}><Heart fill={favorites.includes(a.id)?'currentColor':'none'}/></button></div><small>{a.seasonYear||'Anime'} · {a.episodes||'—'} eps.</small></article>)}</div>
   <section className="services"><div><small>ASSISTA LEGALMENTE</small><h2>Onde assistir</h2><p>O catálogo apresenta informações. A disponibilidade dos episódios depende dos serviços oficiais e das licenças de cada região.</p></div><div className="links">{services.map(s=><button key={s.name} onClick={()=>open(s.url)}>{s.name}<ExternalLink/></button>)}</div></section>
  </main>
  <footer>Anime Play · Catálogo informativo via AniList. Conteúdos e marcas pertencem aos seus titulares.</footer>
  {selected&&<div className="overlay" onClick={()=>setSelected(null)}><section className="modal" onClick={e=>e.stopPropagation()}><button className="close" aria-label="Fechar" onClick={()=>setSelected(null)}><X/></button><img src={selected.coverImage.large} alt=""/><div><small>DETALHES DO ANIME</small><h2>{selected.title.english||selected.title.romaji}</h2><p>{(selected.description||'Sem sinopse disponível.').replace(/<[^>]*>/g,'')}</p><p>{selected.genres.join(' · ')}</p><button className="primary" onClick={()=>{setSelected(null);setPlayerOpen(true)}}><Play/> Abrir player interno</button><button className="secondary" onClick={()=>toggle(selected.id)}><Heart/> {favorites.includes(selected.id)?'Remover dos favoritos':'Adicionar aos favoritos'}</button><button className="secondary" onClick={()=>open(services[0].url)}><ExternalLink/> Procurar no streaming oficial</button><small>O player reproduz links diretos de vídeo autorizados (MP4, WebM ou HLS).</small></div></section></div>}
  {playerOpen&&<div className="overlay player-overlay" onClick={closePlayer}><section className="player-modal" onClick={e=>e.stopPropagation()}><div className="player-top"><button onClick={closePlayer} className="back"><ArrowLeft/> Voltar</button><strong>PLAYER ANIME PLAY</strong><button className="close-player" onClick={closePlayer} aria-label="Fechar"><X/></button></div><div className="video-stage">{playingUrl?<video ref={videoRef} controls playsInline autoPlay preload="metadata" controlsList="nodownload" onDoubleClick={()=>{const v=videoRef.current;if(v?.requestFullscreen)v.requestFullscreen()}}/>:<div className="video-placeholder"><Play size={48}/><p>Seu vídeo será reproduzido aqui</p><small>Adicione um link direto de uma fonte autorizada</small></div>}</div><div className="player-form"><label htmlFor="video-url">LINK DO VÍDEO</label><div className="url-row"><input id="video-url" type="url" inputMode="url" placeholder="https://servidor.com/episodio.mp4" value={videoUrl} onChange={e=>setVideoUrl(e.target.value)}/><button className="primary" onClick={startPlayback}><Play size={17}/> Reproduzir</button></div>{playerError&&<p className="player-error">{playerError}</p>}<p className="player-note">Aceita links diretos HTTPS nos formatos MP4, WebM e M3U8. Serviços de streaming podem bloquear reprodução incorporada.</p></div></section></div>}
 </div>
}
