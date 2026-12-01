globalThis.LammaChess=(function(){
"use strict";
const FILES="abcdefgh",PROMOTIONS=["q","r","b","n"];
const START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
function clone(g){return JSON.parse(JSON.stringify(g));}
function side(p){return p===p.toUpperCase()?"w":"b";}
function enemy(s){return s==="w"?"b":"w";}
function inside(r,c){return r>=0&&r<8&&c>=0&&c<8;}
function sq(r,c){return r*8+c;}
function coords(s){return [Math.floor(s/8),s%8];}
function name(s){const [r,c]=coords(s);return FILES[c]+(8-r);}
function parseSquare(s){if(typeof s!=="string"||!/^[a-h][1-8]$/.test(s))throw Error("Invalid square");return (8-Number(s[1]))*8+FILES.indexOf(s[0]);}
function freshBoard(){const b=Array(64).fill(null),rows=START.split("/");for(let r=0;r<8;r++){let c=0;for(const ch of rows[r]){if(/[1-8]/.test(ch))c+=Number(ch);else b[sq(r,c++)]=ch;}}return b;}
function createGame(){return {board:freshBoard(),turn:"w",castling:"KQkq",enPassant:null,halfmove:0,fullmove:1,status:"playing",winner:null,lastMove:null};}
function isAttacked(board,target,by){
 const [r,c]=coords(target),pawn=by==="w"?"P":"p",pawnRow=r+(by==="w"?1:-1);
 for(const dc of [-1,1])if(inside(pawnRow,c+dc)&&board[sq(pawnRow,c+dc)]===pawn)return true;
 const knight=by==="w"?"N":"n";
 for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])if(inside(r+dr,c+dc)&&board[sq(r+dr,c+dc)]===knight)return true;
 const king=by==="w"?"K":"k";
 for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&inside(r+dr,c+dc)&&board[sq(r+dr,c+dc)]===king)return true;
 const rays=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
 for(let i=0;i<rays.length;i++){const [dr,dc]=rays[i];let rr=r+dr,cc=c+dc,dist=1;while(inside(rr,cc)){const p=board[sq(rr,cc)];if(p){if(side(p)===by){const kind=p.toLowerCase();if(kind==="q"||(i<4&&kind==="r")||(i>=4&&kind==="b")||(dist===1&&kind==="k"))return true;}break;}rr+=dr;cc+=dc;dist++;}}
 return false;
}
function kingSquare(board,s){return board.findIndex(p=>p===(s==="w"?"K":"k"));}
function inCheck(g,s=g.turn){const k=kingSquare(g.board,s);return k<0||isAttacked(g.board,k,enemy(s));}
function pseudo(g){
 const b=g.board,s=g.turn,opp=enemy(s),out=[];
 const add=(from,to,extra={})=>{const target=b[to];if(target&&side(target)===s)return;if(target&&(target.toLowerCase()==="k"))return;out.push({from,to,...extra});};
 for(let from=0;from<64;from++){const p=b[from];if(!p||side(p)!==s)continue;const [r,c]=coords(from),kind=p.toLowerCase();
 if(kind==="p"){const d=s==="w"?-1:1,start=s==="w"?6:1,promo=s==="w"?0:7,nr=r+d;if(inside(nr,c)&&!b[sq(nr,c)]){const to=sq(nr,c);if(nr===promo)for(const promotion of PROMOTIONS)out.push({from,to,promotion});else{add(from,to);if(r===start&&!b[sq(r+2*d,c)])add(from,sq(r+2*d,c));}}
 for(const dc of [-1,1]){const rr=r+d,cc=c+dc;if(!inside(rr,cc))continue;const to=sq(rr,cc),target=b[to];if(target&&side(target)===opp&&target.toLowerCase()!=="k"){if(rr===promo)for(const promotion of PROMOTIONS)out.push({from,to,promotion});else add(from,to);}else if(g.enPassant===to)out.push({from,to,enPassant:true});}}
 else if(kind==="n"){for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])if(inside(r+dr,c+dc))add(from,sq(r+dr,c+dc));}
 else if(kind==="k"){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&inside(r+dr,c+dc))add(from,sq(r+dr,c+dc));
 if(s==="w"&&from===60&&!inCheck(g,"w")){if(g.castling.includes("K")&&!b[61]&&!b[62]&&b[63]==="R"&&!isAttacked(b,61,"b")&&!isAttacked(b,62,"b"))out.push({from,to:62,castle:"K"});if(g.castling.includes("Q")&&!b[59]&&!b[58]&&!b[57]&&b[56]==="R"&&!isAttacked(b,59,"b")&&!isAttacked(b,58,"b"))out.push({from,to:58,castle:"Q"});}
 if(s==="b"&&from===4&&!inCheck(g,"b")){if(g.castling.includes("k")&&!b[5]&&!b[6]&&b[7]==="r"&&!isAttacked(b,5,"w")&&!isAttacked(b,6,"w"))out.push({from,to:6,castle:"k"});if(g.castling.includes("q")&&!b[3]&&!b[2]&&!b[1]&&b[0]==="r"&&!isAttacked(b,3,"w")&&!isAttacked(b,2,"w"))out.push({from,to:2,castle:"q"});}}
 else {const dirs=kind==="b"?[[-1,-1],[-1,1],[1,-1],[1,1]]:kind==="r"?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(inside(rr,cc)){const to=sq(rr,cc);if(!b[to])out.push({from,to});else{if(side(b[to])===opp&&b[to].toLowerCase()!=="k")out.push({from,to});break;}rr+=dr;cc+=dc;}}}
 }
 return out;
}
function rawMove(g,m){
 const n=clone(g),b=n.board,p=b[m.from],captured=b[m.to];b[m.from]=null;
 if(m.enPassant)b[m.to+(n.turn==="w"?8:-8)]=null;
 if(m.castle==="K"){b[63]=null;b[61]="R";}if(m.castle==="Q"){b[56]=null;b[59]="R";}
 if(m.castle==="k"){b[7]=null;b[5]="r";}if(m.castle==="q"){b[0]=null;b[3]="r";}
 b[m.to]=m.promotion?(n.turn==="w"?m.promotion.toUpperCase():m.promotion):p;
 const rights=n.castling.split("");
 const remove=x=>{const i=rights.indexOf(x);if(i>=0)rights.splice(i,1);};
 if(p==="K"){remove("K");remove("Q");}if(p==="k"){remove("k");remove("q");}
 if(m.from===63||m.to===63)remove("K");if(m.from===56||m.to===56)remove("Q");if(m.from===7||m.to===7)remove("k");if(m.from===0||m.to===0)remove("q");
 n.castling=rights.join("");
 n.enPassant=p.toLowerCase()==="p"&&Math.abs(m.to-m.from)===16?(m.from+m.to)/2:null;
 n.halfmove=p.toLowerCase()==="p"||captured||m.enPassant?0:n.halfmove+1;
 if(n.turn==="b")n.fullmove++;
 n.turn=enemy(n.turn);n.lastMove={from:m.from,to:m.to,promotion:m.promotion||null};
 return n;
}
function legalMoves(g,from=null){
 if(g.status!=="playing")return [];
 return pseudo(g).filter(m=>(from===null||m.from===from)&&!inCheck(rawMove(g,m),g.turn));
}
function applyMove(g,move){
 const match=legalMoves(g).find(m=>m.from===move.from&&m.to===move.to&&(m.promotion||null)===(move.promotion||null));
 if(!match)throw Error("Illegal chess move");
 const n=rawMove(g,match),moves=legalMoves(n);
 if(!moves.length){if(inCheck(n,n.turn)){n.status="checkmate";n.winner=enemy(n.turn);}else n.status="stalemate";}
 else if(n.halfmove>=100)n.status="draw-50-move";
 else if(!n.board.some(p=>p&&p.toLowerCase()!=="k")&&n.board.filter(p=>p&&p.toLowerCase()==="k").length===2)n.status="draw-insufficient";
 return n;
}
function toFEN(g){let rows=[];for(let r=0;r<8;r++){let row="",empty=0;for(let c=0;c<8;c++){const p=g.board[sq(r,c)];if(!p)empty++;else{if(empty)row+=empty;empty=0;row+=p;}}if(empty)row+=empty;rows.push(row);}return rows.join("/")+" "+g.turn+" "+(g.castling||"-")+" "+(g.enPassant===null?"-":name(g.enPassant))+" "+g.halfmove+" "+g.fullmove;}
return {createGame,legalMoves,applyMove,isAttacked,inCheck,toFEN,parseSquare,squareName:name};
})();