import {writeFileSync} from 'node:fs';
import {sources} from '../src/sources.js';
const results=[];
for(let i=0;i<sources.length;i+=5){
  await Promise.all(sources.slice(i,i+5).map(async s=>{
    try{const r=await fetch(s.url,{signal:AbortSignal.timeout(25000),headers:{'User-Agent':'BrianLukonsolo-CourseSourceCheck/1.0'}});await r.arrayBuffer();results.push({title:s.title,url:s.url,status:r.status,finalUrl:r.url});}
    catch(e){results.push({title:s.title,url:s.url,status:null,error:e.message});}
  }));
}
const packages=await Promise.all(['langchain','langgraph','langchain-openai','langgraph-checkpoint-sqlite'].map(async name=>{
  const url=`https://pypi.org/pypi/${name}/json`;
  const r=await fetch(url,{signal:AbortSignal.timeout(25000)});const data=await r.json();
  return {name,version:data.info.version,url};
}));
writeFileSync('docs/source-verification.json',JSON.stringify({checkedAt:new Date().toISOString(),method:'HTTP GET of primary reference pages; PyPI JSON package metadata. Status alone does not establish factual correctness; lesson claims were reviewed against official documentation.',results:results.sort((a,b)=>a.url.localeCompare(b.url)),packages},null,2)+'\n');
const failures=results.filter(r=>r.status!==200);
console.log(JSON.stringify({sources:results.length,http200:results.length-failures.length,failures,packages},null,2));
if(failures.length)process.exitCode=1;
