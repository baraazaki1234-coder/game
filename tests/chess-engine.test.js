// Deterministic regression tests for LammaChess. Load chess-engine.js first.
(function(){
 const C=globalThis.LammaChess,assert=(v,m)=>{if(!v)throw Error("FAIL: "+m)},checks=[];
 let g=C.createGame();assert(C.legalMoves(g).length===20,"opening has 20 legal moves");checks.push("opening move count");
 assert(C.toFEN(g)==="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","initial FEN");checks.push("initial FEN");
 const play=(from,to,promotion)=>{g=C.applyMove(g,{from:C.parseSquare(from),to:C.parseSquare(to),promotion});};
 play("e2","e4");assert(g.turn==="b"&&g.enPassant===C.parseSquare("e3"),"double pawn step sets en passant");checks.push("turn and en passant target");
 play("e7","e5");play("g1","f3");assert(C.legalMoves(g).some(m=>m.from===C.parseSquare("b8")&&m.to===C.parseSquare("c6")),"knight move legal");checks.push("ordinary legal moves");
 let illegal=false;try{C.applyMove(g,{from:C.parseSquare("f3"),to:C.parseSquare("f5")})}catch(e){illegal=true}assert(illegal,"illegal move rejected");checks.push("illegal move rejection");
 g=C.createGame();play("e2","e4");play("a7","a6");play("e4","e5");play("d7","d5");play("e5","d6");assert(g.board[C.parseSquare("d5")]===null&&g.board[C.parseSquare("d6")]==="P","en passant capture");checks.push("en passant capture");
 g=C.createGame();g.board=Array(64).fill(null);g.board[60]="K";g.board[63]="R";g.board[4]="k";g.castling="K";assert(C.legalMoves(g,60).some(m=>m.to===62&&m.castle==="K"),"white kingside castle available");g=C.applyMove(g,{from:60,to:62});assert(g.board[62]==="K"&&g.board[61]==="R"&&!g.castling.includes("K"),"castling moves rook and clears right");checks.push("castling");
 g=C.createGame();g.board=Array(64).fill(null);g.board[60]="K";g.board[4]="k";g.board[8]="P";g.turn="w";g.castling="";g=C.applyMove(g,{from:8,to:0,promotion:"q"});assert(g.board[0]==="Q","promotion to queen");checks.push("promotion");
 g=C.createGame();play("f2","f3");play("e7","e5");play("g2","g4");play("d8","h4");assert(g.status==="checkmate"&&g.winner==="b","Fool's mate");checks.push("checkmate detection");
 return {passed:checks.length,checks};
})();