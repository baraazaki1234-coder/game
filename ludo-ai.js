globalThis.LammaLudoAI=(function(){
"use strict";
function chooseMove(game,dice,engine){
 const moves=engine.legalMoves(game,dice);
 if(!moves.length)return null;
 const player=game.turn;
 const tokens=game.players[player].tokens;
 let best=moves[0],bestScore=-Infinity;
 for(const index of moves){
  const old=tokens[index],next=old===-1?0:old+dice;
  let score=next*1.2;
  if(old===-1)score+=18;
  if(next>=58)score+=100;
  if(next>=52&&next<58)score+=12;
  if(next>=0&&next<=51){
   const cell=engine.globalTrack(player,next);
   if(engine.isSafe(cell))score+=8;
   for(let other=0;other<game.players.length;other++){
    if(other===player)continue;
    for(const op of game.players[other].tokens){
     if(op>=0&&op<=51&&engine.globalTrack(other,op)===cell)score+=45;
     if(op>=0&&op<=51&&!engine.isSafe(engine.globalTrack(other,op))){
      const distance=(cell-engine.globalTrack(other,op)+52)%52;
      if(distance>0&&distance<=6)score+=Math.max(0,7-distance)*1.4;
     }
    }
   }
  }
  if(score>bestScore){bestScore=score;best=index;}
 }
 return best;
}
return {chooseMove};
})();