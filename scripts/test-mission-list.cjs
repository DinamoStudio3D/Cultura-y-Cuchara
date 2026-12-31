const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function run(user){
 const nodes={},node=id=>nodes[id]||(nodes[id]={innerHTML:'',addEventListener(){}});let missions,profile;
 const db={collection:name=>({where(){return this},orderBy(){return this},limit(){return this},doc(){return this},onSnapshot(fn){if(name==='chabaquitoMissions')missions=fn;return()=>{}}})};
 const window={};vm.runInNewContext(read('js/chabaquito-public-v2.js'),{window,console,document:{readyState:'complete',addEventListener(){},getElementById:id=>/^chabaquitoV2(Public|Missions|Profile|Rewards)$/.test(id)?node(id):null}});
 window.ChabaquitoPublicV2.start({db,auth:{onAuthStateChanged(fn){fn(user);return()=>{}}}});
 const item=(id,targetCount)=>({id,data:()=>({title:id,description:'d',type:'unique_places',targetCount,badge:{title:'b'}})});
 missions({docs:[item('Cinco',5),item('Tres',3),item('Una',1)]});return nodes;
}
test('the easiest mission comes first and the steps are explained',()=>{const n=run(null),html=n.chabaquitoV2Missions.innerHTML;
 assert.deepEqual([...html.matchAll(/<h3>(.*?)<\/h3>/g)].map(m=>m[1]),['Una','Tres','Cinco']);
 assert.match(n.chabaquitoV2Public.innerHTML,/class="vl-mission-how"/);assert.match(n.chabaquitoV2Public.innerHTML,/href="#chabaquitoV2Start"/);assert.match(n.chabaquitoV2Public.innerHTML,/id="chabaquitoV2Start"/);});
test('progress is shown only to people with an account',()=>{assert.doesNotMatch(run(null).chabaquitoV2Missions.innerHTML,/<progress/);assert.equal(run({uid:'a'}).chabaquitoV2Missions.innerHTML.match(/<progress/g).length,3);});
test('a link to a part of the open section scrolls to it instead of reopening the section',()=>{assert.match(read('index.html'),/part !== shown && shown\.contains\(part\) && shown\.contains\(link\)\) \{\s*event\.preventDefault\(\);/);});
