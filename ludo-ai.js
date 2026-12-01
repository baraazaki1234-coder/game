globalThis.LammaLudoAI=(function(){
"use strict";
const PROFILES={
 balanced:{name:"متوازن",capture:52,advance:1.25,safety:10,threat:2.2,release:20,home:22,finish:180},
 aggressive:{name:"هجومي",capture:105,advance:1.05,safety:4,threat:0.65,release:17,home:17,finish:165},
 cautious:{name:"حذر",capture:34,advance:1.0,safety:20,threat:5.8,release:19,home:26,finish:190},
 runner:{name:"عدّاء",capture:24,advance:2.0,safety:5,threat:1.1,release:16,home:36,finish:220}
};
function sameTeam(game,a,b){return game.teams&&a%2===b%2;}
function chooseMove(game,dice,engine,profile="balanced"){
 const moves=engine.legalMoves(game,dice);
 if(!moves.length)return null;
 const cfg=PROFILES[profile]||PROFILES.balanced;
 const player=game.turn,tokens=game.players[player].tokens;
 let best=moves[0],bestScore=-Infinity;
 for(const index of moves){
  const old=tokens[index],next=old===-1?0:old+dice;
  let score=next*cfg.advance;
  if(old===-1)score+=cfg.release;
  if(old>=0&&old<=51&&next>=52)score+=cfg.home;
  if(next>=58)score+=cfg.finish;
  if(next>=52&&next<58)score+=8+(next-52)*1.5;
  if(next>=0&&next<=51){
   const cell=engine.globalTrack(player,next);
   if(engine.isSafe(cell))score+=cfg.safety;
   for(let other=0;other<game.players.length;other++){
    if(other===player||sameTeam(game,player,other))continue;
    for(const op of game.players[other].tokens){
     if(op>=0&&op<=51){
      const otherCell=engine.globalTrack(other,op);
      if(otherCell===cell)score+=cfg.capture;
      if(!engine.isSafe(otherCell)){
       const distance=(cell-otherCell+52)%52;
       if(distance>0&&distance<=6)score-=cfg.threat*(7-distance);
      }
     }
    }
   }
   // A piece already exposed is worth moving toward a safe square, especially for cautious bots.
   if(old>=0&&old<=51&&!engine.isSafe(engine.globalTrack(player,old))&&!engine.isSafe(cell)){
    score-=cfg.threat*1.5;
   }
  }
  // Prefer moving an exposed piece over leaving it threatened when alternatives are close.
  if(old>=0&&old<=51&&engine.isSafe(engine.globalTrack(player,old)))score+=2;
  if(score>bestScore){bestScore=score;best=index;}
 }
 return best;
}
function getProfile(playerIndex,humanIndex){
 const order=["balanced","aggressive","cautious","runner"];
 const relative=(playerIndex-humanIndex+4)%4;
 return order[relative]||"balanced";
}
function profileName(profile){return (PROFILES[profile]||PROFILES.balanced).name;}
return {chooseMove,getProfile,profileName,PROFILES};
})();