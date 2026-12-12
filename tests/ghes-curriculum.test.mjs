import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import test from 'node:test';
import {parse} from 'parse5';
import policy from '../src/utils/course-policy.js';
const programme=JSON.parse(readFileSync(new URL('../src/data/ghes-admin.json',import.meta.url),'utf8'));
const paths=['pathways/ghes-administrator/',...programme.courses.flatMap(c=>[`courses/${c.slug}/`,...c.modules.map(m=>`courses/${c.slug}/${m.slug}/`)])];
const nodes=(n)=>[n,...(n.childNodes??[]).flatMap(nodes)];
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;

test('every authored course has independent complete policy coverage and a matching preview manifest',()=>{
 assert.equal(programme.courses.length,4);assert.equal(programme.courses.reduce((s,c)=>s+c.estimatedHours,0),programme.totalEstimatedHours);
 const seen=new Set();
 for(const c of programme.courses){
  const config=JSON.parse(readFileSync(new URL(`../${c.configPath}`,import.meta.url),'utf8'));
  assert.deepEqual(policy.validateCoursePolicy(config),[],c.courseCode);assert.equal(config.status,'draft');assert.equal(config.isTemplate,false);assert.equal(config.credential.badgeEligible,false);
  assert.equal(config.courseCode,c.courseCode);assert.deepEqual(config.outcomes,c.outcomes);assert.equal(c.modules.length,3);assert.equal(c.checks.length,3);
  c.modules.forEach((m,i)=>{assert.ok(!seen.has(m.id));seen.add(m.id);assert.equal(m.outcome,c.outcomes[i]);assert.equal(c.checks[i].moduleId,m.id);assert.deepEqual(c.checks[i].outcomeNumbers,[i+1]);assert.ok(m.sources.length);m.sources.forEach(id=>assert.ok(programme.sources.some(s=>s.id===id)));assert.ok(existsSync(new URL(`../static${m.diagram}`,import.meta.url)));});
 }
 assert.equal(seen.size,12);
});
test('all seventeen preview destinations are built with draft and shared-shell boundaries',()=>{
 assert.equal(paths.length,17);
 // Docusaurus may omit the sitemap entirely when all routes are noindex drafts.
 const sitemapFile=new URL('../build/sitemap.xml',import.meta.url);
 const sitemap=existsSync(sitemapFile)?readFileSync(sitemapFile,'utf8'):'';
 if(!existsSync(sitemapFile)) assert.equal(programme.status,'draft');
 assert.doesNotMatch(sitemap,/ghes-(?:administrator|platform|identity|automation|operations)/);

 for(const path of paths){
  const html=readFileSync(new URL(`../build/${path}index.html`,import.meta.url),'utf8');const all=nodes(parse(html));
  assert.equal(all.filter(n=>n.tagName==='h1').length,1,path);
  assert.ok(all.some(n=>n.tagName==='link'&&attr(n,'rel')==='canonical'&&attr(n,'href')===`https://learn.skunkworksacademy.com/${path}`),`Canonical mismatch ${path}`);
  assert.equal(all.filter(n=>n.tagName==='main').length,1,path);
  assert.ok(all.some(n=>attr(n,'name')==='robots'&&attr(n,'content')==='noindex,follow'),path);
  assert.equal(all.filter(n=>n.tagName==='script'&&attr(n,'data-skunkworks-react-safe')==='true').length,1,path);
  assert.ok(!all.some(n=>n.tagName==='nav'&&(attr(n,'class')??'').split(' ').includes('navbar')),path);
  assert.match(html,/Curriculum draft/);assert.doesNotMatch(html,/Enrol now|"@type":"(?:Course|Offer)"|Assessor focus:|Starting case \(independent\):/);
  for(const n of all.filter(n=>n.tagName==='a')){const href=attr(n,'href');if(href?.startsWith('/courses/ghes-')||href==='/pathways/ghes-administrator/'){assert.ok(existsSync(new URL(`../build${href}index.html`,import.meta.url)),`Broken preview link ${href}`);}}
 }
});
