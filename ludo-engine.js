globalThis.LammaLudo=(function(){
"use strict";
const COLORS=["red","green","yellow","blue"];
const START=[0,13,26,39];
const SAFE=[0,8,13,21,26,34,39,47];
const SURPRISE=[5,18,31,44];
const PATH=[];
for(let c=1;c<=5;c++)PATH.push([6,c]);
for(let r=5;r>=0;r--)PATH.push([r,6]);
PATH.push([0,7],[0,8]);
for(let r=1;r<=5;r++)PATH.push([r,8]);
for(let c=9;c<=14;c++)PATH.push([6,c]);
PATH.push([7,14],[8,14]);
for(let c=13;c>=9;c--)PATH.push([8,c]);
for(let r=9;r<=14;r++)PATH.push([r,8]);
PATH.push([14,7],[14,6]);
for(let r=13;r>=9;r--)PATH.push([r,6]);
for(let c=5;c>=0;c--)PATH.push([8,c]);
PATH.push([6,0],[7,0]);
const HOME=[
 [[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
 [[0,7],[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
 [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8],[7,7]],
 [[14,7],[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]
];
function freshTokens(){return Array.from({length:4},()=>[-1,-1,-1,-1]);}
function createGame(teams=false){return {teams:!!teams,players:COLORS.map((color,i)=>({color,index:i,tokens:[-1,-1,-1,-1],shield:0,abilityUsed:false})),turn:0,dice:null,sixInRow:0,status:"playing",winner:null,turns:0};}
function clone(g){return JSON.parse(JSON.stringify(g));}
function legalMoves(g,dice=g.dice){if(g.status!=="playing"||!Number.isInteger(dice)||dice<1||dice>6)return [];const tokens=g.players[g.turn].tokens;return tokens.map((p,i)=>({p,i})).filter(({p})=>p===-1?dice===6:p<58&&p+dice<=58).map(x=>x.i);}
function roll(g,value){if(g.status!=="playing"||g.dice!==null)throw Error("Roll is not available now");if(!Number.isInteger(value)||value<1||value>6)throw Error("Dice must be 1..6");const n=clone(g);if(value===6)n.sixInRow++;else n.sixInRow=0;
if(n.sixInRow>=3){n.dice=null;n.sixInRow=0;n.turn=(n.turn+1)%4;n.turns++;return {game:n,rolled:value,forfeited:true,moves:[]};}
n.dice=value;const moves=legalMoves(n,value);if(!moves.length){n.dice=null;n.turn=(n.turn+1)%4;n.turns++;return {game:n,rolled:value,autoPassed:true,moves:[]};}return {game:n,rolled:value,moves};}
function globalTrack(player,progress){return (START[player]+progress)%52;}
function isSafe(index){return SAFE.includes(index);}
function useAbility(g){if(g.status!=="playing"||g.players[g.turn].abilityUsed)throw Error("Ability unavailable");const n=clone(g);n.players[n.turn].abilityUsed=true;n.players[n.turn].shield=1;return n;}
function applyMove(g,tokenIndex,eventRoll){const options=legalMoves(g);if(!options.includes(tokenIndex))throw Error("Illegal token move");const n=clone(g),player=n.turn,dice=n.dice;let p=n.players[player].tokens[tokenIndex];p=p===-1?0:p+dice;const result={game:n,captured:[],finished:false,won:false,event:null};
if(p>=58){p=58;result.finished=true;}
n.players[player].tokens[tokenIndex]=p;
if(p>=0&&p<=51){const target=globalTrack(player,p);if(!isSafe(target)){for(let other=0;other<4;other++){if(other===player||(n.teams&&other%2===player%2))continue;for(let t=0;t<4;t++){const op=n.players[other].tokens[t];if(op>=0&&op<=51&&globalTrack(other,op)===target){if(n.players[other].shield>0){n.players[other].shield--;result.captured.push({player:other,token:t,blocked:true});}else{n.players[other].tokens[t]=-1;result.captured.push({player:other,token:t});}}}}}}
if(p>=0&&p<=51&&SURPRISE.includes(globalTrack(player,p))){const event=Number.isInteger(eventRoll)&&eventRoll>=1&&eventRoll<=3?eventRoll:1+Math.floor(Math.random()*3);if(event===1){n.players[player].shield=1;result.event="shield";}else if(event===2){result.event="extraTurn";}else{result.event="coins";}}
const teamWon=n.teams?n.players.filter(x=>x.index%2===player%2).every(x=>x.tokens.every(t=>t===58)):n.players[player].tokens.every(x=>x===58);if(teamWon){n.status="won";n.winner=player;result.won=true;}
if(dice!==6&&result.event!=="extraTurn"){n.turn=(player+1)%4;n.sixInRow=0;n.turns++;}n.dice=null;result.game=n;return result;}
function tokenCell(player,progress){if(progress===-1)return null;if(progress===58)return {finished:true};if(progress<=51)return PATH[globalTrack(player,progress)];return HOME[player][progress-52];}
function board(){return {path:PATH.map(x=>x.slice()),home:HOME.map(a=>a.map(x=>x.slice())),safe:SAFE.slice(),starts:START.slice()};}
return {COLORS,START,SAFE,SURPRISE,PATH,HOME,createGame,legalMoves,roll,applyMove,useAbility,tokenCell,globalTrack,isSafe,board};
})();
