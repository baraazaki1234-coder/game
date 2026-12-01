// Basic deterministic regression checks for LammaLudo. Run in a browser console after loading ludo-engine.js.
(function(){
 const L=globalThis.LammaLudo, assert=(v,m)=>{if(!v)throw Error("FAIL: "+m)}, checks=[];
 assert(L.PATH.length===52,"52 track squares");checks.push("52-square path");
 assert(new Set(L.PATH.map(p=>p.join(","))).size===52,"unique track");checks.push("unique coordinates");
 let g=L.createGame(),r=L.roll(g,6);assert(r.moves.length===4,"six releases any token");g=L.applyMove(r.game,2).game;assert(g.players[0].tokens[2]===0&&g.turn===0,"six bonus turn");checks.push("six exits base and grants turn");
 r=L.roll(g,3);g=L.applyMove(r.game,2).game;assert(g.players[0].tokens[2]===3&&g.turn===1,"move and rotate turn");checks.push("turn rotation");
 g=L.createGame();g.players[0].tokens[0]=50;g.dice=2;assert(L.applyMove(g,0).game.players[0].tokens[0]===52,"home lane entry");checks.push("home lane entry");
 g=L.createGame();g.players[0].tokens=[57,58,58,58];g.dice=1;assert(L.applyMove(g,0).won,"exact finish wins");checks.push("exact finish");
 g=L.createGame();g.players[0].tokens[0]=9;g.players[1].tokens[0]=49;g.dice=1;let m=L.applyMove(g,0);assert(m.captured.length===1&&m.game.players[1].tokens[0]===-1,"capture");checks.push("capture");
 g=L.createGame();g.players[0].tokens[0]=7;g.players[1].tokens[0]=47;g.dice=1;assert(L.applyMove(g,0).captured.length===0,"safe square");checks.push("safe square");
 g=L.createGame();g.players[0].tokens[0]=57;assert(!L.legalMoves(g,2).includes(0),"no overshoot");checks.push("no overshoot");
 g=L.createGame();let q=L.roll(g,6);g=q.game;g.dice=null;q=L.roll(g,6);g=q.game;g.dice=null;q=L.roll(g,6);assert(q.forfeited&&q.game.turn===1,"three sixes");checks.push("three sixes rule");
 g=L.createGame(true);g.players[0].tokens=[57,58,58,58];g.players[2].tokens=[58,58,58,58];g.dice=1;assert(L.applyMove(g,0).won,"team wins when both partners finish");checks.push("team victory condition");\n g=L.createGame(true);g.players[0].tokens[0]=9;g.players[2].tokens[0]=36;g.dice=1;assert(L.applyMove(g,0).captured.length===0,"do not capture partner");checks.push("partner immunity");\n g=L.createGame(true);g.players[0].tokens=[57,58,58,58];g.players[2].tokens=[58,58,58,58];g.dice=1;assert(L.applyMove(g,0).won,"team wins when both partners finish");checks.push("team victory condition");\n g=L.createGame(true);g.players[0].tokens[0]=9;g.players[2].tokens[0]=36;g.dice=1;assert(L.applyMove(g,0).captured.length===0,"do not capture partner");checks.push("partner immunity");\n return {passed:checks.length,checks};
})();