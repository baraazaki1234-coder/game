// Deterministic regression tests for LammaLudo. Run after loading ludo-engine.js.
(function(){
 const L=globalThis.LammaLudo, assert=(v,m)=>{if(!v)throw Error("FAIL: "+m)}, checks=[];
 assert(L.PATH.length===52,"52-square path");checks.push("52-square path");
 assert(new Set(L.PATH.map(p=>p.join(","))).size===52,"unique track");checks.push("unique coordinates");
 let g=L.createGame(),r=L.roll(g,6);assert(r.moves.length===4,"six releases tokens");g=L.applyMove(r.game,2).game;assert(g.players[0].tokens[2]===0&&g.turn===0,"six grants extra turn");checks.push("six exit and bonus");
 r=L.roll(g,3);g=L.applyMove(r.game,2).game;assert(g.players[0].tokens[2]===3&&g.turn===1,"move and rotate");checks.push("turn rotation");
 g=L.createGame();g.players[0].tokens[0]=50;g.dice=2;assert(L.applyMove(g,0).game.players[0].tokens[0]===52,"home lane");checks.push("home lane");
 g=L.createGame();g.players[0].tokens=[57,58,58,58];g.dice=1;assert(L.applyMove(g,0).won,"exact finish");checks.push("exact finish");
 g=L.createGame();g.players[0].tokens[0]=9;g.players[1].tokens[0]=49;g.dice=1;let m=L.applyMove(g,0);assert(m.captured.length===1&&m.game.players[1].tokens[0]===-1,"capture");checks.push("capture");
 g=L.createGame();g.players[0].tokens[0]=7;g.players[1].tokens[0]=47;g.dice=1;assert(L.applyMove(g,0).captured.length===0,"safe square");checks.push("safe square");
 g=L.createGame();g.players[0].tokens[0]=57;assert(!L.legalMoves(g,2).includes(0),"no overshoot");checks.push("no overshoot");
 g=L.createGame();let q=L.roll(g,6);g=q.game;g.dice=null;q=L.roll(g,6);g=q.game;g.dice=null;q=L.roll(g,6);assert(q.forfeited&&q.game.turn===1,"three sixes");checks.push("three sixes");
 g=L.createGame(true);g.players[0].tokens=[57,58,58,58];g.players[2].tokens=[58,58,58,58];g.dice=1;assert(L.applyMove(g,0).won,"team win");checks.push("team victory");
 g=L.createGame(true);g.players[0].tokens[0]=9;g.players[2].tokens[0]=36;g.dice=1;assert(L.applyMove(g,0).captured.length===0,"partner immunity");checks.push("partner immunity");
 g=L.createGame();g=L.useAbility(g);assert(g.players[0].shield===1&&g.players[0].abilityUsed,"guardian shield");let threw=false;try{L.useAbility(g)}catch(e){threw=true}assert(threw,"one use only");checks.push("one-use ability");
 g=L.createGame();g.players[0].tokens[0]=4;g.dice=1;m=L.applyMove(g,0,2);assert(m.event==="extraTurn"&&m.game.turn===0,"surprise extra turn");checks.push("surprise event");
 g=L.createGame();g.players[0].tokens[0]=4;g.dice=1;m=L.applyMove(g,0,1);assert(m.event==="shield"&&m.game.players[0].shield===1,"surprise shield");checks.push("surprise shield");
 g=L.createGame();g.players[0].tokens[0]=8;g.players[1].tokens[0]=48;g.players[1].shield=1;g.dice=1;m=L.applyMove(g,0);assert(m.captured[0].blocked&&m.game.players[1].tokens[0]===48&&m.game.players[1].shield===0,"shield blocks capture");checks.push("shield blocks capture");
 if(globalThis.LammaLudoAI){
  const AI=globalThis.LammaLudoAI;
  const profiles=["balanced","aggressive","cautious","runner"];
  g=L.createGame();g.players[0].tokens=[8,30,-1,-1];g.players[1].tokens[0]=48;g.dice=1;
  assert(AI.chooseMove(g,1,L,"aggressive")===0,"aggressive bot captures when available");checks.push("aggressive bot prioritizes capture");
  for(const profile of profiles){g=L.createGame();g.players[0].tokens[0]=12;g.dice=2;const pick=AI.chooseMove(g,2,L,profile);assert(L.legalMoves(g,2).includes(pick),"profile returns legal move: "+profile);}
  checks.push("all bot profiles choose legal moves");
  assert(new Set(profiles.map(p=>AI.profileName(p))).size===4,"distinct profile labels");checks.push("distinct bot profiles");
  assert(AI.getProfile(1,0)==="aggressive"&&AI.getProfile(2,0)==="cautious"&&AI.getProfile(3,0)==="runner","relative bot profiles");checks.push("bot profile assignment");
 }
 return {passed:checks.length,checks};
})();