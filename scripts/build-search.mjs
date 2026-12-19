// Generate public-only snapshots. Run from the site root with Node 22+.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=process.cwd(), origin='https://teenagerslens.github.io/';
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const box={window:{}};vm.runInNewContext(read('config.js'),box);vm.runInNewContext(read('briefings.js'),box);
const {supabaseUrl,supabaseAnonKey}=box.window.TL_CONFIG;
const res=await fetch(supabaseUrl+'/rest/v1/public_articles?select=*&order=published_at.desc',{headers:{apikey:supabaseAnonKey,Authorization:'Bearer '+supabaseAnonKey},signal:AbortSignal.timeout(30000)});
if(!res.ok)throw Error('Public article fetch failed: '+res.status);
const articles=await res.json();if(!Array.isArray(articles))throw Error('Invalid public response');
// Do not write any output until the complete public response is available.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=s=>/^https?:\/\//i.test(String(s))?String(s):null;
const asset=s=>safe(s)||(/^[\w.-]+$/.test(s||'')?origin+s:null);
const inline=s=>{let out='',last=0;const re=/\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;for(const m of s.matchAll(re)){out+=esc(s.slice(last,m.index));out+=m[1]?'<strong>'+esc(m[1])+'</strong>':m[2]?'<em>'+esc(m[2])+'</em>':'<a href="'+esc(m[4])+'" rel="noopener noreferrer">'+esc(m[3])+'</a>';last=m.index+m[0].length;}return out+esc(s.slice(last));};
function body(text){return String(text||'').split(/\n\s*\n/).map(b=>{b=b.trim();if(!b)return '';if(/^#{1,3}\s+/.test(b)){const [h,...rest]=b.split('\n');return '<h2 class="article-subhead">'+inline(h.replace(/^#{1,3}\s+/,''))+'</h2>'+body(rest.join('\n'));}if(/^[-•]\s+/.test(b))return '<ul>'+b.split('\n').map(l=>'<li>'+inline(l.replace(/^[-•]\s+/,''))+'</li>').join('')+'</ul>';{const im=b.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)\s*([\s\S]*)$/);if(im)return '<figure class="article-inline-media"><img src="'+esc(im[2])+'" alt="'+esc(im[1])+'" loading="lazy" decoding="async">'+(im[3].trim()?'<figcaption class="media-caption">'+esc(im[3].trim())+'</figcaption>':'')+'</figure>';}if(/^>\s?/.test(b))return '<blockquote>'+inline(b.replace(/^>\s?/gm,''))+'</blockquote>';return '<p>'+inline(b)+'</p>';}).join('\n');}
function media(a){let cleanBody=String(a.body||'').trim();const m=cleanBody.match(/^!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)\s*(?:\n\s*\n|\n|$)/);if(m)cleanBody=cleanBody.slice(m[0].length).trim();const sub=cleanBody.match(/^::sub (.+)(?:\n\s*\n|\n|$)/);if(sub)cleanBody=cleanBody.slice(sub[0].length).trim();return {cleanBody,subtitle:sub?.[1]||'',image:asset(a.image_url||a.image||m?.[1])};}
const sources=xs=>'<p class="sources">Sources: '+(xs||[]).filter(s=>safe(s.url)).map(s=>'<a href="'+esc(s.url)+'" rel="noopener noreferrer">'+esc(s.name||new URL(s.url).hostname)+'</a>').join(' · ')+'</p>';
const picture=(url,title,caption)=>url?'<figure class="article-hero-media"><img src="'+esc(url)+'" alt="'+esc(title)+'" decoding="async">'+(caption?'<figcaption>'+esc(caption)+'</figcaption>':'')+'</figure>':'';
const plain=s=>String(s).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*#>]/g,'').replace(/\s+/g,' ').trim();
const outputs=new Map(), manifest={articles:{},briefings:{}};
function page({file,type,title,description,image,author,date,category,content,attrs}){
 let template=read(type==='article'?'article.html':'briefing.html');
 const url=origin+file,desc=plain(description).slice(0,165);
 template=template.replace(/<title>.*?<\/title>/,'<title>'+esc(title)+" — The Teenagers&#39; Lens</title>").replace(/<meta (?:name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\n?/g,'');
 const schema={'@context':'https://schema.org','@type':category?.startsWith('Opinion')?'Article':'NewsArticle',headline:title,description:desc,url,mainEntityOfPage:url,author:author.map(name=>({'@type':'Person',name})),publisher:{'@type':'NewsMediaOrganization',name:"The Teenagers' Lens",url:origin},inLanguage:'en',articleSection:category||'Editors’ Daily 5'};
 if(date)schema.datePublished=date;if(image)schema.image=[image];
 const head=`<link rel="canonical" href="${esc(url)}">\n<meta name="description" content="${esc(desc)}">\n<meta name="author" content="${esc(author.join(', '))}">\n<meta property="og:type" content="article">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(desc)}">\n<meta property="og:url" content="${esc(url)}">\n<meta property="og:image" content="${esc(image||origin+'hero-skyline.jpg')}">\n<meta name="twitter:card" content="summary_large_image">\n${date?'<meta property="article:published_time" content="'+esc(date)+'">':''}\n<script id="story-schema" type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>\n`;
 template=template.replace('</head>',head+'</head>').replace('<body data-page="'+type+'">','<body data-page="'+type+'" '+attrs+'>').replace(/<h1>(.*?)<\/h1>/,'<p class="section-label">$1</p>');
 const mount=type==='article'?'article':'briefing';template=template.replace(new RegExp('<section id="'+mount+'"[^>]*><\\/section>'),'<section id="'+mount+'" aria-label="Article">'+content+'</section>');
 outputs.set(file,template.replace(/[ \t]+\n/g, "\n"));
}
for(const a of articles){if(!/^[\w-]+$/.test(a.id)||!a.title||!a.author_name)throw Error('Invalid public article');const m=media(a),file='story-'+a.id+'.html';manifest.articles[a.id]=file;
 const content='<div class="card-top">'+esc(a.category)+'</div><h1 class="briefing-title">'+esc(a.title)+'</h1>'+(m.subtitle?'<p class="article-subtitle">'+esc(m.subtitle)+'</p>':'')+'<p class="byline">'+esc(a.author_name)+(a.by_editor?' · Co-Editor-in-Chief':' · Grade '+esc(a.author_grade))+(a.published_at?' · <time datetime="'+esc(a.published_at)+'">'+esc(a.published_at.slice(0,10))+'</time>':'')+'</p>'+picture(m.image,a.title)+'<div class="article-body">'+body(m.cleanBody)+'</div>'+sources(a.sources);
 page({file,type:'article',title:a.title,description:m.subtitle||m.cleanBody,image:m.image,author:[a.author_name],date:a.published_at,category:a.category,content,attrs:'data-article-id="'+esc(a.id)+'"'});
}
for(const b of box.window.BRIEFINGS.filter(b=>!b.sample)){if(!/^\d{4}-\d{2}-\d{2}$/.test(b.date))throw Error('Invalid briefing date');for(const [i,x] of b.issues.entries()){const file=`briefing-${b.date}-${i+1}.html`;manifest.briefings[b.date+':'+(i+1)]=file;const image=asset(x.image);const content='<article class="article-shell"><p>'+esc(b.date)+' · '+esc(x.topic)+'</p><h1 class="briefing-title">'+esc(x.headline)+'</h1><p class="byline">By Dohyun Lee &amp; Olivia Han · Co-Editors-in-Chief</p>'+picture(image,x.headline,x.imageCaption)+(x.bullets?.length?'<ul class="issue-bullets">'+x.bullets.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':'')+'<div class="article-body">'+(x.story?.length?x.story:[x.fact,x.why]).map(v=>'<p>'+esc(v)+'</p>').join('')+'</div>'+sources(x.sources)+'</article>';page({file,type:'briefing',title:x.headline,description:x.fact,image,author:['Dohyun Lee','Olivia Han'],date:b.date,content,attrs:`data-briefing-date="${b.date}" data-issue="${i+1}"`});}}
const files=[...outputs.keys()];
// A complete successful build replaces the generated set, including withdrawn stories.
const prior=fs.existsSync('search-manifest.json')?JSON.parse(read('search-manifest.json')):{articles:{},briefings:{}};
for(const [file,content] of outputs)fs.writeFileSync(file,content);
for(const old of [...Object.values(prior.articles),...Object.values(prior.briefings)])if(!outputs.has(old)&&/^(story-[\w-]+|briefing-\d{4}-\d{2}-\d{2}-\d+)\.html$/.test(old))fs.rmSync(old,{force:true});
fs.writeFileSync('search-manifest.json',JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync('search-manifest.js','window.TL_SEARCH = '+JSON.stringify(manifest)+';\n');
const urls=['','articles.html','about.html','write.html',...files];fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>'+esc(origin+u)+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log(JSON.stringify({articles:articles.length,briefingStories:files.length-articles.length,sitemapUrls:urls.length}));
