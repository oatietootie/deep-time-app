// Chess puzzles from real games on Lichess, which shares them freely (CC0). Ten levels, easiest first.
// Each line: the position; the moves, starting with the other player's; the idea behind it.
const CHESS = [
`7n/7P/5K2/6p1/8/6k1/8/8 b - -;g3h4 f6g7 g5g4 g7h8;trappedPiece
4r3/7p/3k2p1/5p2/p1RK1P2/P5PP/1P6/8 w - -;c4a4 e8e4 d4d3 e4a4;skewer
5rk1/3nQpp1/p3p2p/1p1p4/3P4/1P1BPP2/P5Pq/2R2K2 w - -;e7d7 h2h1 f1f2 h1c1;skewer
rnbk3r/pp3B2/2ppP3/2b4p/4P1nq/2NP4/PPP4N/R1BQ1R1K w - -;d1f3 h4h2;kingsideAttack
3rr2k/1p3p2/5p1p/p2p3Q/q2P4/2P1N2P/5PP1/1R4K1 b - -;e8g8 h5h6;
1r1q1rk1/1bb2ppp/p1n1pN2/1ppnP1N1/8/2P3P1/PPQ2PBP/R1B1R1K1 b - -;g7f6 c2h7;kingsideAttack
8/R7/5p1k/5r1p/p2K3P/2P4P/8/8 w - -;a7a4 f5f4 d4c5 f4a4;skewer
4k3/2p3pp/1p6/8/r4P2/2P5/2P3PP/4K2R w K -;g2g3 a4a1 e1f2 a1h1;skewer
rn2k2r/pp1b4/6p1/5p1p/2P1p2B/2P4P/P4PB1/2KR3R b kq -;d7c6 d1d8 e8f7 d8h8;skewer
8/3k4/8/R3K3/8/4P3/8/7r w - -;e3e4 h1h5 e5f6 h5a5;skewer
6r1/p2k4/1pn2p1b/PQpP4/2N1P2P/7q/7R/5RK1 w - -;g1h1 h3f1;hangingPiece
r4nk1/6p1/4p1p1/B3P3/2p5/5P2/1PP5/2K4R w - -;a5c3 a8a1 c1d2 a1h1;skewer
r1bk3r/pp1R3p/1b1Q1N2/4pn2/8/5P2/PPPBPP2/R3KB1q b Q -;c8d7 d6d7;
r2qk1nr/ppp2ppp/2n5/4P2b/2Pp4/P6P/1P1NPPP1/R1BQKB1R w KQkq -;f2f4 d8h4 g2g3 h4g3;
2Q5/pp3R2/3k4/r3p3/2P5/3n4/6PP/7K w - -;f7b7 a5a1 b7b1 a1b1;backRankMate
8/Qp3pkp/2q3p1/6P1/5n2/2P4P/P4P1K/R3r3 w - -;a1e1 c6g2;
r2q1rk1/5pp1/2n4p/p1N5/P1p1Q1b1/2b2NP1/2B2PP1/R3R1K1 b - -;g4f3 e4h7;
6k1/6pp/3N1p2/1P1bb3/8/2r4P/6P1/3R3K w - -;d1d5 c3c1 d5d1 c1d1;
2kr3r/ppp2pp1/8/4p2p/1P1Pn3/P3P3/1BQ1Nb1q/2RK1R2 b - -;f2e3 c2c7;
3r1rk1/pp4p1/7p/5p2/3q4/P2Q3R/1P3PPP/R5K1 w - -;d3g3 d4d1 a1d1 d8d1;backRankMate
r2r2Qk/pb2b1pp/1pn2n1N/4p3/8/2N1B3/PP3PPP/R4RK1 b - -;f6g8 h6f7;smotheredMate
r2qkb1r/1bppnppp/1p2pn2/1N6/2PP4/P3PN2/5PPP/R1BQKB1R b KQkq -;c7c6 b5d6;smotheredMate
5rk1/6p1/5p1p/Q3p1q1/PP2P2N/3P3R/5PPP/R1r3K1 w - -;a1c1 g5c1;backRankMate
r1bq1rk1/p2P2pp/1pp1p1n1/2N2p2/1P1Q4/P7/1BB2PPP/3R2K1 b - -;b6c5 d4g7;kingsideAttack
8/4K3/r7/7R/6k1/8/8/8 w - -;h5h7 a6a7 e7e6 a7h7;skewer
1r3k2/5p1B/1p2p3/1Pb5/6R1/6P1/3r3P/1R5K b - -;b8a8 g4g8 f8e7 g8a8;skewer
4b3/p7/5p2/k1p5/2P2P2/1K6/P1B5/8 w - -;c2d1 e8a4 b3b2 a4d1;skewer
1Bk5/2p4p/1p1b1rp1/8/2Q5/5K2/PPP3PP/8 w - -;f3e4 f6f4 e4d3 f4c4;skewer
1r6/8/6k1/p3Pp2/P1B1p1p1/8/2p5/2K4R w - -;e5e6 b8b1 c1c2 b1h1;skewer
1rb1kb1r/3npBpp/p2p4/q1p2PN1/1p6/2n5/PPPQ1PPP/R1B1K2R b KQk -;e8d8 g5e6;
rnb2r2/1p2kpQB/p3pN1p/2qpP3/5N1P/1R6/PPPn2P1/1K1R4 w - -;d1d2 c5g1 d2d1 g1d1;
2r2Q1k/1b4p1/p3p2p/3pP1N1/1p1q4/2N5/PP4PP/5R1K b - -;c8f8 f1f8;
4r3/8/3b4/2R3B1/3p2kP/5R2/PPP2PP1/6K1 w - -;c5d5 e8e1;
7k/1b4p1/7p/p4B2/P1nr3P/8/5PP1/1R4K1 b - h3;b7e4 b1b8 d4d8 b8d8;
8/8/4B1p1/6k1/7R/2r5/4K2p/8 w - -;h4h2 c3c2 e2e3 c2h2;skewer
8/8/8/3k4/pBp5/P1K2P2/3N4/7r w - -;d2c4 h1c1 c3d2 c1c4;skewer
8/R5p1/4k2p/4p3/1P2P1K1/P4P2/7P/r7 w - -;a7g7 a1g1 g4h4 g1g7;skewer
8/1P4p1/2Q2p1k/4bP1p/7P/3K4/1r6/8 w - -;d3c4 b2c2 c4d5 c2c6;skewer
8/1r2k3/4pp2/3p4/7R/5P1P/6PK/8 b - -;e6e5 h4h7 e7d6 h7b7;skewer
8/1p2k2p/p7/3K1R2/r6P/2P3P1/2P5/8 w - -;f5h5 a4a5 d5d4 a5h5;skewer`,
`r1bq1r1k/pp4pp/8/4b3/3N4/PQN5/1P2B1PP/R4R1K b - -;d8d4 f1f8;backRankMate
5r1k/ppR4p/5qpQ/1B4n1/5P2/8/PP5P/7K b - f3;g5f7 h6f8;hangingPiece
8/pQ5p/2n3pk/P1P1bp2/1P2p3/8/2RNq1PP/1N1R3K w - -;b7c6 e2d1 d2f1 d1f1;fork
3r1k2/pp4p1/4p2p/P4p2/5P2/1Bn1P3/3n1PKP/R4R2 w - -;f1c1 d2b3 c1c3 b3a1;fork
7k/1R5p/p4np1/8/8/1B6/PP2nPPP/R1BrNN1K w - -;f1e3 d1e1 e3f1 e1f1;backRankMate
2br2k1/q4ppp/8/p2Rp3/P1Q5/1B5P/2P2PP1/6K1 b - -;d8d5 c4c8 d5d8 c8d8;hangingPiece
7k/3b4/4pp1p/p6Q/1p6/3Bq3/PP4PP/2R4K w - -;h5g6 e3c1 d3f1 c1f1;hangingPiece
5k2/5Bp1/4Pp1p/1p1b3P/1Ppp2PK/r7/2P5/4R3 b - -;d5g2 e6e7 f8f7 e7e8q;promotion
r1b3k1/b4pp1/p2Rp1p1/1p6/1P2R1n1/P7/5PPP/5K2 b - -;g4f2 d6d8 g8h7 e4h4;
2r2rk1/pp4bp/1q1pp1b1/6B1/7Q/8/P1P3PP/1R3R1K w - -;b1b6 f8f1;backRankMate
2rr4/Q4pkp/5bp1/5b2/8/5N2/P4PPP/2R3K1 w - -;c1c8 d8d1 f3e1 d1e1;backRankMate
r1bq1r1k/1pp1pp2/p2p1N2/4n1B1/3bP3/2NB4/PPP5/R3K2Q b Q -;h8g7 h1h7;
2R5/5pk1/8/8/2pr4/2R5/r5PP/5K2 w - -;c8c4 d4d1;
2R5/5pkp/3pp1pN/pp1b2P1/3b1P2/6KP/8/8 b - -;f7f5 c8g8;
1br2k2/1R1R2pp/4p3/3p1p2/3Pn3/3nPN1P/3N1PP1/6K1 w - -;d2e4 c8c1 f3e1 c1e1;
r3r1k1/p1pb2bp/2pq2N1/5p2/2P5/1RN3Q1/P4PPP/3R2K1 w - -;g6f4 d6d1 c3d1 e8e1;backRankMate
3r1k2/pp3n2/2q2P2/2p2Qr1/P2p4/3P1R2/1PP4B/4RK2 w - -;f5e6 c6f3;hangingPiece
2r3k1/R6p/8/2Ppp3/3r4/6P1/6P1/1R5K b - -;c8c5 b1b8 c5c8 b8c8;
8/7p/4pkp1/8/8/1p2P3/1N4rP/1R2K3 w - -;b2c4 g2g1 e1d2 g1b1;skewer
8/3k4/8/7R/1r2K3/8/1P6/8 w - -;e4d5 b4b5 d5d4 b5h5;skewer
8/2k5/8/r1R5/4p3/2K3PP/p7/8 b - -;c7d6 c5a5 a2a1q a5a1;hangingPiece
Q6r/2q1kppp/2pbp3/3p4/4b1P1/P1P1B2P/1P3P2/R4RK1 w - -;a8h8 d6h2;
8/3k3p/7r/2Rpp3/8/1P2PK2/8/8 b - -;d7e6 c5c6 e6f5 c6h6;skewer
r1bq1rk1/pp3p1p/5b2/2pPN1pQ/1nP2p2/8/PP4PP/RBB2RK1 b - -;f6e5 h5h7;kingsideAttack
7k/4bp1p/p1pp1p1q/4p3/4P3/5QN1/PPP2PPP/6K1 w - -;g3f5 h6c1 f3d1 c1d1;backRankMate
3rr3/p5k1/2R3pp/8/8/2P5/PP3PPP/3R2K1 w - -;d1d8 e8e1;backRankMate
2k5/1p6/3B3p/2P5/3n2pP/6P1/7r/2R2K2 w - -;c1d1 h2h1 f1f2 h1d1;skewer
8/5p2/4k3/8/5P1P/5r2/p2K1P2/R7 w - -;a1a2 f3f2 d2d3 f2a2;skewer
8/1r2pk2/8/5p1R/7P/6PK/8/8 b - -;e7e6 h5h7 f7f6 h7b7;skewer
r2qrn1k/pp5p/2p1b1B1/3p2NQ/3P3P/4P3/PP3PP1/2KR3R b - -;f8g6 h5h7;kingsideAttack
2r4k/p2n2bp/3Pn1p1/3Np3/Q3Pp2/5P1q/PB1R4/5R1K w - -;d2h2 h3f1;hangingPiece
5rk1/1r4pp/Q1p1p3/3pPp2/3P4/2R2P1q/PP3P1P/5R1K w - -;a6b7 h3f1;hangingPiece
8/1r3k2/7R/2Pp1p2/3PnP2/4P3/6K1/8 b - -;b7c7 h6h7 f7e8 h7c7;skewer
r1b4k/ppq3p1/4p3/3p3Q/PP1P1b2/3B4/5rP1/RN2R2K b - -;f4h6 h5e8 f2f8 e8f8;kingsideAttack
rn4k1/p1p3pp/1p1pp2r/5p2/2PPB2q/2P1P3/P1Q2PPP/R1B2RK1 w - -;g2g3 h4h2;kingsideAttack
r1bq1rk1/5pNp/p1nb2nQ/1p1p2N1/3P4/2Pp4/PP3PPP/R1B2RK1 b - -;f7f6 h6h7;kingsideAttack
4r1k1/1pp2ppp/p2bqn2/1b1p2B1/3P4/1NPB1Q1P/PP3PP1/R5K1 w - -;d3f5 e6e1 a1e1 e8e1;sacrifice
4r1k1/1RR2p2/5P2/1p3r2/2p5/2P3P1/1P4P1/6K1 w - -;c7f7 e8e1 g1h2 f5h5;
5qk1/5ppp/8/8/Q7/4P1PP/5PK1/1r2r3 b - -;f8a8 a4a8 b1b8 a8b8;backRankMate
3r2k1/3r1pp1/p6p/8/8/5qP1/2Q1RP1P/4R1K1 b - -;f3f6 e2e8 d8e8 e1e8;`,
`1kn2r2/p2Q4/1pr5/3p3p/3P1q2/2B5/1PP2PPP/R5K1 w - -;d7c6 f4f2 g1h1 f2f1 a1f1 f8f1;backRankMate
1n5r/3pk2p/p3pn2/4qp2/1p6/1P1B1Q2/P1PP1PPP/R3K1NR w KQ -;g1e2 e5a1 e2c1 a1c1;hangingPiece
5Nk1/6pp/p6q/1p1p4/2pP2n1/P1P5/1P3QPP/2R3K1 w - -;f2g3 h6c1 g3e1 c1e1;hangingPiece
2kr1b1r/1ppqnppp/p1n1p3/1B1pNb2/Q2P1B2/2P1P3/PP3PPP/RN2K2R b KQ -;a6b5 a4a8 c6b8 e5d7;pin
4r3/5k2/1p3p2/p2n1B2/2p2PR1/2P5/P1P4P/2K5 b - -;d5c3 f5g6 f7f8 g6e8;skewer
r3kbnr/pp3ppb/2n1p2p/qB1N3P/3P2P1/5N2/PPPB1P2/R2QK2R b KQkq -;a5b5 d5c7 e8d7 c7b5;fork
3rr1k1/1pp2ppp/p1bb1n2/4N3/8/2N5/PPP2PPP/R1B1R1K1 w - -;e5c6 e8e1;hangingPiece
1r1q1b1r/p1Nnk2p/2Q1ppb1/6B1/6P1/7P/PPP5/R3KB1R b KQ -;f6g5 c6e6;
4k3/Rr6/6P1/4NK2/1r3P2/6P1/8/8 w - -;g3g4 b7a7 g6g7 a7g7;hangingPiece
k1r5/6rp/Q3pp2/N2p4/1Pp1qP2/2K3P1/7P/3R4 b - -;g7a7 a6c8;hangingPiece
1r1R3k/4bQpp/8/4P1Pn/p4p1P/P4q2/1P6/1K1R4 b - -;e7d8 f7e8;backRankMate
r1bq1r2/1p2n1p1/pbn1p1k1/3p2N1/3P3B/2PQ4/P4PPP/RN3RK1 b - -;g6h6 d3h7;
rn1qkb1r/pbpnp3/1p3p2/6Np/8/2N4P/PPP1BPP1/R1BQK2R b KQkq -;f6g5 e2h5 h8h5 d1h5;
5k2/p4ppp/2p5/2N5/6P1/3b1K1P/r7/4R3 b - -;a2a3 c5d7 f8g8 e1e8;backRankMate
1k1rr3/bpp2p1p/p1p4n/4N1Q1/1P2P3/3P4/2q2PPP/5RK1 b - -;e8e5 g5d8;hangingPiece
8/ppp5/6kp/1r4p1/8/P1B3K1/1PN5/8 b - -;g6f5 c2d4 f5e4 d4b5;fork
r2qkbnr/pp3pp1/2pp4/3NP3/3nP3/P2P2P1/1PP2QB1/R1B2RK1 b kq -;d6e5 f2f7;
r1bqk2r/pp1p1ppp/4pn2/2b1n3/4P3/1BP1Q3/PP3PPP/RNB1K1NR w KQkq -;e3c5 e5d3 e1f1 d3c5;fork
3rr1k1/5pp1/p1p4p/q1p1b3/P3R3/1P1P1Q2/2P2PPP/4R1K1 w - -;e4e5 a5e1 e5e1 e8e1;backRankMate
3r3k/ppQ2p1p/8/8/4P3/2N2N2/PPP2PP1/1K5q w - -;f3g1 h1g1 c3d1 d8d1;backRankMate
2R5/8/8/3k4/1p1r3P/3pK3/8/8 b - -;d3d2 c8d8 d5e6 d8d4 d2d1q d4d1;skewer
r3r1k1/pp3ppp/1q6/8/8/1P2PQ2/1P4PP/R4RK1 b - -;e8e3 f3f7 g8h8 f7f8 a8f8 f1f8;backRankMate
8/8/8/2p1K3/k1P5/1p1Q4/8/8 w - -;d3b3 a4b3 e5d5 b3b4;hangingPiece
r2q1bnr/ppp1k3/2n4p/3P4/4PpQP/8/PPP3P1/RNB1K2R b KQ -;c6e5 g4e6;
r2q1rk1/pp2bppp/8/3bp3/2Pn4/1NQ1B3/PP2BPPP/3R1RK1 w - -;c4d5 d4e2 g1h1 e2c3;fork
8/1p6/p5K1/3np2P/1Pk2p2/P4P2/6r1/B4R2 w - -;g6f5 d5e3 f5e5 e3f1;fork
r1b1k1nr/p1p2ppp/1p1p1q2/2b5/1P2P3/2N5/P1P1QPPP/R1B1KB1R b KQkq b3;c5b4 e2b5 c8d7 b5b4;fork
r4r2/5p1p/3p1N2/1p3Rkp/4P2R/p2q4/7K/8 b - -;g5h4 f5h5;
6k1/1p4pp/2b5/3p4/1P1p1RB1/3Rr3/6PP/6K1 b - -;e3d3 g4e6 g8h8 f4f8;backRankMate
r4r1k/ppp3pp/2nbQp1q/3pN3/3P4/PP2P2R/1BP3PP/R5K1 b - -;h6g6 e5g6;pin
rnb2rk1/pp3pp1/3b3p/3NNq2/3P4/6P1/PP2PP1P/R2QKB1R w KQ -;d5e3 d6b4 d1d2 b4d2;
r1bqkbnr/1p1p1ppp/2n1p3/1Np1P3/8/P7/1BPP1PPP/R2QKBNR b KQkq -;g8e7 b5d6;smotheredMate
r3k2r/pp3ppp/4p3/4B1P1/2PP1P2/4pq1P/1PQ2b1K/1R3B1R w kq -;f1g2 f3g3;
4r3/p2q4/4kp2/1p1p1p2/1Bpr1PRQ/P7/KPP5/8 b - -;f5g4 h4g4 e6f7 g4d7;skewer
2r2Q1k/1b1q2bp/p3p1pQ/3p2P1/4P3/3P1R2/2rBN3/3RK3 b - -;c8f8 f3f8 g7f8 h6f8;kingsideAttack
8/6p1/6p1/6Pp/3kr2P/3p1K2/8/1R6 b - -;e4h4 b1b4 d4d5 b4h4;skewer
r4rQk/ppp3pp/2n4N/8/1b1q4/2N5/PP4PP/R4R1K b - -;f8g8 h6f7;smotheredMate
r2qk1nr/pp1b1ppp/8/3Pp3/Qb1n4/2N2N2/PP2PPPP/R1B1KB1R w KQkq -;a4b4 d4c2 e1d1 c2b4;fork
r1bb3k/pp1p2pp/2nP1r2/q4p1Q/2BNp3/2N1P3/PP3PPP/R4RK1 b - -;a5c5 h5e8 f6f8 e8f8;kingsideAttack
rn1q1rk1/p1p1bppp/bp2pn2/6N1/2PPN3/3QB3/PP3PPP/R3KB1R b KQ -;h7h6 e4f6 g7f6 d3h7;kingsideAttack`,
`1k1r3r/pp3ppp/2n2n2/qNb1pQ2/8/1R2B3/PPP2PPP/2K4R w - -;e3c5 a5d2 c1b1 d2d1 h1d1 d8d1;backRankMate
4r2R/1p2r1p1/p1pp2Q1/3PkP2/4q3/8/PPP5/1K5R w - -;h8e8 e4h1 g6g1 h1g1;backRankMate
4r2k/5Qpp/1R1p2r1/p7/8/6PP/4qR1K/8 b - -;e2e3 f7f8 e8f8 f2f8;backRankMate
rnbqkb1r/ppp1pppp/8/3n3Q/2B5/8/PPPP1PPP/RNB1K1NR b KQkq -;g7g6 h5d5 d8d5 c4d5;
1r4k1/p3q1bp/2prp1p1/5p2/N4P2/3P4/PPPQ2PP/1R2R1K1 w - -;a4c5 g7d4 g1h1 d4c5;fork
8/1b3ppk/PP5p/4Pp2/1b3P2/6PK/5B1P/1r6 b - -;b1b2 a6b7 b2f2 b7b8q;promotion
r5k1/p4pp1/3bq1r1/1ppN4/7Q/4B2P/PPP2PP1/3R3K b - -;d6e5 d5e7 e6e7 h4e7;fork
8/2R3pk/2p1N2p/8/6r1/3n2P1/5PKP/8 b - -;g4g6 e6f8 h7g8 f8g6;fork
r5k1/1p1Q2pp/2p5/p2p4/8/4q3/6PP/5R1K b - -;e3b6 d7f7 g8h8 f7f8 a8f8 f1f8;backRankMate
r3kb1r/1p2qp2/p1np1npp/4P3/2B5/2P2Q2/PP3PPP/RNB1R1K1 w kq -;e5f6 e7e1 c4f1 e1c1;fork
3r1r2/1b1n1ppk/p1q2n1p/1p1Np3/4P3/P1PB1QB1/5PPP/2R1R1K1 b - -;h7g8 d5e7 g8h8 e7c6;fork
r1bq1r2/1p2n1p1/p3pPk1/2bp2N1/6Q1/8/PPP2PPP/R1B2RK1 b - -;g7f6 g5e6 g6f7 e6d8;fork
r7/2N2p2/1r2kp1p/4p3/2p1P3/b4P2/PPP2P1P/2K3R1 b - -;e6e7 c7d5 e7e6 d5b6;fork
8/1kp4P/1p2p3/4P1r1/8/5K2/p7/7R b - -;g5h5 h1h5 a2a1q h7h8q;promotion
1r5r/p4k2/2p4p/6p1/6R1/8/PbPN1K1P/1R6 b - -;b2d4 g4d4 b8b1 d2b1;hangingPiece
2R5/1P4kp/4ppp1/8/3P4/P3nNNP/1r4P1/3n2K1 w - -;b7b8q b2g2 g1h1 d1f2;
5r2/2P5/N6p/3k4/3b2p1/4p3/6PP/2R1NK2 w - -;f1e2 f8f2 e2d1 f2d2;
1qk4r/1p3p2/p1bb1r1p/5p2/3Q1p2/PBPP4/1P3RPP/4R1K1 b - -;h8g8 d4f6;hangingPiece
rn2kbnr/ppp2ppp/4p1b1/3pP3/3P2Pq/5P1N/PPP1K2P/RNBQ1B1R b kq -;b8c6 c1g5 h4g5 h3g5;trappedPiece
8/5kRp/2b2p2/pppq4/3p4/1P1Pr1PP/P1P2Q1K/5R2 b - -;f7g7 f2f6 g7g8 f6f8;
8/5P1R/p7/1p6/8/P5K1/1k6/2q5 b - -;c1c2 h7h2 c2h2 g3h2;pin
5rk1/6pp/8/p7/8/4Q3/1q3PPP/2R3K1 w - -;e3c3 b2f2 g1h1 f2f1 c1f1 f8f1;backRankMate
8/3R3p/6pk/1p3p2/1r1p1P2/6P1/4KP2/8 b - -;h6h5 d7h7 h5g4 h7h4;
r2qk2r/pbp1n1bp/1pn1Q1N1/3pP3/8/2PB4/PP3PPP/RNB1K2R b KQkq -;h7g6 d3g6 e8f8 e6f7;
8/8/4B1K1/8/6Q1/8/2kn4/5q2 b - -;f1d3 e6f5 c2c3 f5d3;pin
r4rk1/pp2q1p1/2nb2Bp/3p2B1/3Pn3/2P4Q/PP4P1/RN3R1K w - -;g5e7 f8f1;hangingPiece
2rq1rk1/pp3p2/4pbbQ/8/4N2P/3n1P2/PP4P1/1K1R3R b - h3;d8b6 e4f6;hangingPiece
rnb1k2r/pp3ppp/2p2B2/3p4/3P4/2qB1N2/P1P2PPP/R2QK2R w KQkq -;d1d2 c3a1 e1e2 a1h1;skewer
rnbq2kr/ppp3pp/3b1n2/4N3/3p4/1QP5/PP3PPP/RNB1K2R b KQ -;c8e6 b3e6 g8f8 e6f7;hangingPiece
rnb1kb1r/ppp2qpp/3p4/3N4/2BPp3/8/PPP2PPP/R1BQK2R b KQkq -;c8e6 d5c7 f7c7 c4e6;discoveredAttack
4r3/P5pk/7p/8/2PpqP2/1Q1p3P/1P1Br3/2KR4 b - -;e2d2 d1d2 e4h1 d2d1;hangingPiece
4r1k1/ppp2ppp/8/3N4/1b3B2/1P3Q2/Pq3PPP/2R3K1 w - -;d5b4 b2c1 f4c1 e8e1;backRankMate
8/8/2R4p/8/r3n3/2PNk2P/2P5/1K6 w - -;d3b2 e4d2 b1c1 a4a1;
2rqk2r/pb1p1ppp/1p1Qpn2/n3P3/2P5/B1PB1P2/P5PP/2KR2NR b k -;f6g8 d6f8;
1rb3k1/p4ppp/8/2p1Q3/8/4PN2/Pq3PPP/3R2K1 b - -;b2e5 d1d8 e5e8 d8e8;backRankMate
8/8/6K1/6P1/8/4pkP1/8/8 w - -;g6h7 e3e2 g5g6 e2e1q;promotion
3r1rk1/pq3p1p/2pR2pQ/2p1n3/2P1P3/1PBP3P/6P1/2R4K b - -;d8d6 c3e5 f7f6 e5d6;hangingPiece
k6r/p4pp1/2p1p3/2Pp4/3P2P1/1PQb1P2/q2B4/3R2K1 b - -;d3b5 d1a1 a2a1 c3a1;trappedPiece
r2r2k1/2pNQpp1/q1P1p2p/4P3/p5Pn/P7/5P1P/3R1RK1 b - -;h4g6 d7f6 g7f6 d1d8 a8d8 e7d8;discoveredAttack
8/1pr2pR1/p7/k2KP3/8/5P1P/5P2/8 w - -;e5e6 f7e6 d5e5 c7g7;discoveredAttack`,
`4R2k/1pp2qp1/1pnp3p/8/1PP5/P6Q/1B3PPP/6K1 b - -;f7e8 h3h6 h8g8 h6g7;pin
3r4/BPq3pp/Q1R1pk2/4p3/5n2/P7/5PPP/6K1 w - -;c6c7 d8d1 a6f1 f4e2 g1h1 d1f1;backRankMate
r4rk1/5ppp/pp6/2b1B3/8/1P1q4/P2P1PKP/R2Q1R2 w - -;d1g4 d3d5 g4f3 d5e5;fork
r1bqkb1r/1p1p1ppp/p1n5/3pPN2/5P2/8/PPP3PP/RNBQK2R b KQkq -;c6e7 f5d6;smotheredMate
4r1rk/pp3Q2/3p1n1p/2p2N2/2P5/2q5/P4PPP/R3R1K1 w - -;e1e8 c3a1 e8e1 a1e1;hangingPiece
r1b2r1k/3q2p1/p1pbp3/5p2/3N4/2PQ4/PP3PPP/R1B1R1K1 w - -;d4e6 d6h2 g1h2 d7d3;discoveredAttack
1r3k2/p3n1bp/6p1/2BQ2N1/5P2/7P/1q4PK/8 b - -;b2f6 g5h7 f8e8 h7f6;fork
r1b1q1k1/ppp3pp/8/3Pnp2/P1P5/B2Q1N2/5PPP/R5K1 w - -;a1e1 e5f3 g2f3 e8e1;discoveredAttack
r1bqkb1r/pp2npp1/n7/1N1p3p/Q2PpB1P/2P1P3/PP3PP1/R3K1NR b KQkq -;c8d7 b5d6;smotheredMate
4k2r/p4p1p/P5p1/1p2Pp2/2bB4/7P/6P1/R6K b k -;e8d7 e5e6 f7e6 d4h8;discoveredAttack
3r2k1/p1R2ppp/1p2p3/8/PP2n3/4B3/2P3PP/R2r3K w - -;a1d1 d8d1 e3g1 e4f2;smotheredMate
8/5ppk/1RBr3p/2n5/8/5PPP/7K/8 b - -;c5d3 c6e4 g7g6 b6d6;discoveredAttack
5rk1/rP3Bpp/2n2n2/2P2bN1/3pP2q/NQ3P2/P5P1/R1B1bK2 b - -;f8f7 b3f7 g8h8 f7f8 f6g8 g5f7;smotheredMate
r2qkb1r/pp1npppp/3p4/1Nn5/8/8/PPP2PPP/RNBQR1K1 b kq -;g7g6 b5d6;smotheredMate
r3k3/4p3/p4b2/1ppb1qp1/3p3p/P2P1N1P/1PP1QPP1/2K1R1R1 w q -;f3h2 f5f4 c1b1 f4h2;fork
rn2kb1r/ppq1pppp/5n2/3p1b2/3P4/5NP1/PP1NPP1P/R1BQKB1R w KQkq -;f1g2 f5c2 e1g1 c2d1;trappedPiece
r1b2rk1/pp3pp1/2n1p2p/8/2Nq4/3BR3/PPQ2PPP/3R2K1 b - -;c6b4 d3h7 g8h8 d1d4 b4c2 h7c2;discoveredAttack
r1bqr3/pppp2p1/3k1N2/2b3BQ/3p4/5n2/PPP2PPP/RN2R1K1 w - -;g1f1 e8e1;
1k1r4/pp4p1/2p5/8/4q3/1P4PQ/P4R1P/7K w - -;h3g2 d8d1 f2f1 d1f1;pin
3R4/5ppk/p3p2p/r3Pr2/5P2/P6P/6P1/5RK1 b - f3;a5a3 g2g4 f5f4 f1f4;trappedPiece
1r2r1k1/4bppp/p2q4/2pP1p2/Q1P5/P4B2/5PPP/1R2R1K1 b - -;b8b1 a4e8 e7f8 e1b1;intermezzo
3q2rk/ppR1NQbp/3pp1p1/8/3P4/4P2P/PP4P1/6K1 b - -;g8f8 e7g6 h7g6 f7g7;kingsideAttack
8/8/6k1/2R2N2/2b4P/6bK/6P1/2r5 w - -;f5g3 c4e6 h3h2 c1c5;discoveredAttack
2kr2r1/p1p1q1bp/1P1pp3/5p2/1P1P4/2NBnP2/3Q1P1P/R4RK1 w - -;b6a7 e7g5 g1h1 g5g2;kingsideAttack
3rr1k1/p4ppp/4bn2/q7/8/1PNB1Q1P/P4PP1/R4RK1 b - -;a5c3 d3h7 g8h7 f3c3;discoveredAttack
r1bqk2r/ppppnpbp/4p1p1/8/2P1PB2/6Q1/PPP1NPPP/RN2K2R b KQkq -;g7b2 f4c7 d8c7 g3c7;trappedPiece
8/R1b2rkp/6p1/8/3Ppq2/1P5Q/1P3P2/R6K w - -;h3e3 f4h2;
r1b2rk1/ppq2ppp/2pb4/3pnNPn/4p3/1P2P2P/PBPPNP2/R2QKB1R w KQ -;f5d6 e5f3;smotheredMate
rn1qkb1r/ppp1pppp/1n6/4N2b/8/1B5P/PPPP1PP1/RNBQ1RK1 b kq -;h5d1 b3f7;
r2q2rk/pp2Np1p/3p1P1Q/2p1p2p/3n4/P2P4/1P3PPP/2R2RK1 b - -;g8g6 e7g6 f7g6 h6g7;pin
r2qk1nr/pp1bbppp/8/n3Q3/3P1p2/2P1P3/PP3PPP/RN2KBNR w KQkq -;e5g7 e7f6 g7h8 f6h8;trappedPiece
8/R4pk1/8/8/3r1N2/p5KP/r5P1/8 b - -;a2a1 f4e6 g7h6 e6d4;pin
6R1/p7/2p5/3n4/4N3/2P5/PP3rp1/2K2k2 b - -;f2e2 e4g3 f1f2 g3e2;fork
8/8/6P1/1pB5/1P5k/1r6/4K3/8 b - -;b3g3 c5f2 h4h5 f2g3;pin
2rr2k1/3q1p1p/p3p1pB/1p2P1N1/3nBn2/bP3Q2/P1R2PPP/3R2K1 w - -;f3f4 d4e2 c2e2 d7d1 e2e1 d1e1;fork
r3kbnr/ppp1q1pp/3p1p2/3Pn3/8/5P2/PPPBPP1P/RN1QKB1R w KQkq -;f3f4 e5f3;smotheredMate
2r5/3qr1kp/6p1/p2p1pQ1/P2Np3/1PPb3P/5PP1/2RR2K1 b - -;h7h6 d4f5 d7f5 g5e7;pin
r1br4/1n4k1/p2p1p2/1p1Pp2Q/1p2P3/2P1b2P/P1BN2P1/5R1K w - -;d2f3 d8h8 h5h8 g7h8;trappedPiece
r3k3/1p3p1p/p3bBn1/q3p2Q/4P3/3B4/P1P2PPP/1R2R1K1 w q -;b1b7 a5e1 d3f1 e6c4;pin
2r1r1k1/pp1R1pbp/6p1/4p1q1/PPn5/1Q2P3/1B3PPP/3R2K1 b - -;c4b2 b3f7 g8h8 f7g7;kingsideAttack`,
`3r1rk1/p4p1p/4p1p1/2q1P1NP/2pp1P2/1Pb5/P1Q3P1/2R2RK1 w - -;h5g6 d4d3 c2f2 c3d4;pin
5r2/r4kp1/p1pp1p2/2p4q/2P1PpR1/1P1P1P2/P3K1Q1/R7 b - -;h5h6 a1h1 h6h1 g2h1;trappedPiece
8/1b1Nb2p/p4kp1/4pp2/3p4/7P/PPr1NPP1/4R1K1 b - -;f6e6 e2d4 e6d7 d4c2;pin
8/pp2pRk1/2qp4/6b1/6r1/2P5/PP4nP/5Q1K b - -;g7g6 f1f5 g6h6 f7h7;fork
r1b1k2r/p1p2ppp/2nb1n2/1B2p3/4N3/8/PPPPQPqP/RNB1KR2 b Qkq -;g2e4 e2e4 f6e4 b5c6;pin
r1k2b2/pp1b3p/2p1n3/5B2/8/2P5/PP1N2PP/4RK2 b - -;e6c5 e1e8 c8c7 e8a8;skewer
1k6/pPn5/2R5/8/6p1/Q3P1Pp/P2r1r2/6RK w - -;g1c1 f2h2 h1g1 d2g2 g1f1 h2h1;exposedKing
r3kbnr/1pq2ppp/2n1p3/PN1pNb2/3P1B2/8/1PP2PPP/R2QK2R b KQkq -;c7e7 e5c6 b7c6 b5c7 e8d8 c7a8;fork
7k/pbp3p1/3N4/2pq2B1/3b3P/1P1B2PK/P1Q2r2/4R3 b - -;f2c2 e1e8 d5g8 d6f7;pin
2kr3r/3q1pp1/Q1p1p1p1/8/3P1P1n/1P2P3/P4P1P/2RR2K1 b - -;d7b7 c1c6 c8b8 c6b6;pin
r1bqkb1r/1pp1pppp/p1n2n2/8/Q1BP4/P3PN2/1P3PPP/RNB2RK1 b kq -;b7b5 c4b5 a6b5 a4a8;pin
5r1k/1p4p1/2p1Q3/p3B2p/Pn1P4/5r1P/1P6/6K1 b - -;f3f5 e6h6 h8g8 h6g7;pin
6b1/6P1/5P1K/p2p4/8/k7/7P/8 b - -;a3b4 h6g6 d5d4 f6f7 g8f7 g6f7;trappedPiece
3r2k1/1p3p1b/2p4p/p3p1p1/P3P1P1/2P2P1q/4R3/4QRK1 b - -;d8d3 e2h2 d3f3 h2h3;trappedPiece
4r3/p4kbQ/1p4p1/2p1q3/8/P1PP4/1P3P2/1K1R1n1R w - -;h1f1 e8h8 h7h8 g7h8;trappedPiece
8/kp6/6B1/3p3P/n7/4pR2/2P2bP1/3K4 w - -;h5h6 a4c3 d1c1 e3e2 f3f2 e2e1q;promotion
r1bqkbnr/p4ppp/2p1p3/np2N3/2pP4/2N1P3/PP3PPP/R1BQKB1R b KQkq -;f7f6 d1h5 g7g6 e5g6 h7g6 h5h8;trappedPiece
r2q1rk1/p2bbpp1/1p2pn1p/2ppB3/3P4/2NBP3/PPP2PPP/R2Q1RK1 w - -;c3e2 c5c4 d3c4 d5c4;trappedPiece
5r1k/8/p5p1/1p2PB2/3r2P1/P7/1P5P/5RK1 w - -;f5g6 d4g4 g1h1 f8f1;fork
rn4k1/pq1pb1r1/1p2p2p/4Pp2/2pP2p1/P1P1N2P/1PQ2P1B/RB3RK1 w - -;e3f5 g4h3 f5g3 b7g2;discoveredAttack
6rk/8/p1q5/8/8/1Q3B1P/5b2/3R3K b - -;c6c7 b3b2 c7g7 b2f2;fork
8/7p/2k5/4PP2/3P2P1/2P4P/2rp4/5RK1 w - -;f5f6 c2c1 f6f7 c1f1 g1f1 d2d1q;attraction
2bqkbnr/5ppp/r3p3/1p1pN3/2pPPB2/PpP5/1P3PPP/RB1Q1RK1 b k -;f7f6 d1h5 g7g6 e5g6 h7g6 h5h8;trappedPiece
r3k2r/pbp2ppp/1p2p3/3pP1q1/3Pn3/1N6/PPP1PPBP/R2Q1RK1 w kq -;f2f3 g5e3 g1h1 e4f2 f1f2 e3f2;fork
rn2k3/ppp5/5p2/PPp1p3/2P1P1b1/3R1KP1/3N1P1q/3Q1R1r w q -;f3g4 h2h5;
2r1r2k/1R3Qp1/p1p3Bp/2b1p1q1/2P5/1P4P1/P6P/5R1K b - -;e8f8 f7g7;kingsideAttack
rn1q1r2/1pp2pk1/p2b1N1p/3p4/3P2Q1/2N5/PPP2PPP/R4RK1 b - -;g7f6 c3d5;
5k2/4qp2/6p1/1P6/8/rBQ1P3/2P2P2/2K5 b - -;a3a7 c3h8;
8/7N/R7/5pp1/4p2k/3nP3/3K1PP1/4r3 b - -;e1f1 a6h6 h4g4 h7f6;
8/8/8/8/r7/1pK5/p2R4/k7 b - -;a1b1 d2d1;
6k1/3bbrPp/4q3/1pp1p2Q/3pP3/3P2R1/5rPP/2B3RK b - -;f2f1 h5h7 g8h7 g7g8q;attraction
2Q4k/1p4pp/p4n1b/4p3/4n3/P1P2R1P/1r1r2P1/5R1K b - -;f6g8 c8g8 h8g8 f3f8;attraction
r2q1bnr/p4ppp/Q1pk2n1/4p3/3P4/4N3/PPP2PPP/R1B1K2R b KQ -;d8b6 e3c4 d6c7 c4b6;fork
2r1k3/4pp2/1R1p3p/p2n2p1/3P4/1P4P1/PB1K1P1P/8 w - -;b6a6 d5b4 a6a5 c8c2 d2d1 c2b2;fork
Q7/p4ppk/7p/1PN5/7b/5PqP/2P3P1/4rRK1 w - -;c5e4 e1f1 g1f1 g3e1;attraction
r2r2k1/1pN2ppp/p4n2/4p3/1b6/1P2P3/b1P2PPP/2KR1B1R w - -;c7a8 b4a3;
r1b1k2r/pppp1ppp/3b4/8/3nP2q/3P3P/PPP2KP1/RNBQ1BNR w kq -;g2g3 h4g3;
2kr3r/pb3p2/1pqp1b2/2p2p2/6B1/2NP4/PPP3PP/R2Q1RK1 w - -;f1f5 c6g2;kingsideAttack
r1bk3r/pp1p1Bpp/8/8/3qP3/1Q5n/PP4PP/RN3RK1 w - -;g1h1 d4g1 f1g1 h3f2;smotheredMate
8/6K1/R7/6P1/7r/1k6/p7/8 w - -;g5g6 h4a4 a6a4 b3a4 g7f7 a2a1q;promotion`,
`r2qk2r/pp1bppQp/3p1np1/2p1n1N1/2B1P3/3P4/PPP2PPP/RN2K2R b KQkq -;h8g8 c4f7 e5f7 g7f7;fork
4r2k/5Qp1/3q2Pp/p2pr3/1p6/1P6/P1P5/1K1R3R b - -;d6e7 h1h6 g7h6 g6g7 h8h7 g7g8q;doubleCheck
4r2k/p4Q2/2p3Pp/5pp1/1P1q4/P7/3r2P1/5R1K b - -;d4d7 g6g7 h8h7 g7g8q;doubleCheck
2r2k1r/pp1pnppp/1q6/8/3nPp2/P1N5/BPP3PP/1R1Q1RK1 w - -;f1f4 d4e2 g1h1 e2f4;doubleCheck
8/8/4Q1pp/5p1k/3B3q/P4P2/5KP1/8 w - -;f2e3 h4e1 e3d3 e1e6;skewer
3q1rk1/ppp4p/2p3p1/4R3/1B2N3/1P1P2P1/P1P1r3/2KR4 b - -;f8e8 e5e8 d8e8 e4f6 g8g7 f6e8;fork
2B5/pp6/8/8/7P/P4k1N/2p2P1K/2n5 w - -;c8f5 c1d3 f5d3 c2c1q;promotion
r1b3k1/pp1n1Rpp/8/3n2N1/7r/2q5/P4QPP/R1B4K b - -;c3a1 f7f8 d7f8 f2f7 g8h8 f7f8;fork
4b3/3q2k1/p3pp1p/1p4n1/1P3B1P/P2r4/5PP1/1QR3K1 b - h3;g5h7 c1c7 d7c7 f4c7;pin
r1b1k1r1/p2n1pqp/1pp5/4P3/8/1P6/P1PPQ1B1/1NK3R1 b q -;d7e5 g2c6 e8f8 g1g7;pin
5rk1/ppp2rpp/8/1q1pp2N/6Q1/3PP2P/PPP5/2K3R1 b - -;b5d7 h5f6 f7f6 g4d7;pin
4rnk1/5p2/5Pp1/1pP1P1Q1/7R/3P1K2/1q4PP/8 b - -;b2e5 h4h8 g8h8 g5h6 f8h7 h6g7;attraction
1B4k1/5p2/p5p1/2p5/1qP1b3/1N4Q1/PKp3B1/3r2NR w - -;g1e2 d1b1 h1b1 c2b1q;promotion
8/pR4P1/2p4k/8/6n1/3B4/PPP3q1/4K3 w - -;g7g8q g2f2 e1d1 g4e3 d1c1 f2e1;exposedKing
1k1r3r/1pp1n2p/8/4Q3/8/p2p2B1/3K1PPP/q6R b - -;a1h1 e5c7 b8a7 c7a5;fork
r1bq1r1k/pp3ppB/5b1B/4p2R/2P5/3p4/PP1Q1PPP/R5K1 b - -;h8h7 h6g7 h7g7 d2h6 g7g8 h6h7;discoveredAttack
3rk2r/ppp3pp/2n1B3/2b1p3/8/2P5/PPPB1PPP/R2K3R w k -;f2f3 c5e3 d1e2 e3d2;pin
r1b2rk1/p1p2p1p/2p3P1/3pP3/1P5q/2N5/P1n2PQP/R2K1BR1 b - -;c8f5 g6h7 g8h7 g2g7;doubleCheck
r1bqnrk1/pp1n1p1Q/4p1p1/3p2bP/1Pp5/P2BP3/1BPP1P2/RN2K1NR b KQ -;g8h7 h5g6 h7g8 h1h8;doubleCheck
6R1/1p1k3P/2p5/2P5/4P3/3K4/p5P1/7r w - -;h7h8q h1h8 g8h8 a2a1q;promotion
5r1k/pB5p/5p2/8/4N1R1/3KQ3/P5P1/3q4 w - -;e3d2 f8d8 d3c3 d8d2 e4d2 d1g4;skewer
8/p1N4p/1p2r1k1/3p2p1/3P4/1PP2R1P/P4nPK/4r3 w - -;c7e6 e1h1 h2g3 f2e4 g3g4 h7h5;
r3q3/1b3rb1/3p1k1R/2p2p2/1pP1pQ1R/pP1P3P/P4P2/2K5 b - -;g7h6 h4h6 f6g7 f4g5 g7f8 h6h8;
r3q2k/pbpn2pB/1p2p1Np/8/2PP4/2P5/P1Q3PP/5RK1 b - -;h8h7 g6f8 h7g8 c2h7;doubleCheck
5rk1/4RRpp/8/p1pB4/2Pb4/1r4P1/5P1P/6K1 b - -;b3b8 f7g7 g8h8 g7h7;doubleCheck
r3k2r/pppq1ppp/2nb4/8/3PPp2/5B2/PPP2PPP/R2Q1RK1 b kq -;e8c8 f3g4 f7f5 g4f5 d7f5 e4f5;pin
5r1k/ppp3p1/4Q3/3p1p2/3q4/P1B4P/1P3PPK/8 b - -;d4f2 e6h6 h8g8 h6g7;pin
Q7/5pk1/4r1pP/6R1/8/2P3PK/8/4q3 b - -;g7h6 a8h8 h6g5 h8h4 g5f5 h4f4;sacrifice
8/r7/3pp3/2nk1p2/1R3P2/P1p1PK1P/2N5/8 b - -;c5d3 b4d4 d5c6 d4d3;fork
2rk2n1/6q1/3Q4/3pPpb1/3N4/pPp5/P7/2R1K3 b - -;g7d7 d4e6 d8e8 d6f8;fork
1r6/5R2/1k2pp1r/2b1p1p1/2P5/p1B3P1/P1K2P2/3R4 b - -;h6h2 d1b1 b6c6 b1b8;skewer
3r2k1/6p1/1p3p1p/p1bb1B2/8/2B4P/1PP2PP1/3R2K1 b - -;d8d6 d1d5 d6d5 f5e6 g8f8 e6d5;fork
r3k2r/pbp2pp1/1p2p3/4q3/2P1P3/1P1QP1Pp/P3B2P/3R1RK1 b kq -;b7e4 d3d7 e8f8 d7f7;
2kr4/B1p2p1p/1p4r1/2bPpp1q/2P5/6P1/PPQ3PP/R4R1K w - -;f1f5 h5h2 h1h2 g6h6 f5h5 h6h5;attraction
4r2k/pp2q2p/5p2/7Q/1P1n4/3B3P/P1p2PP1/2R2K2 w - -;h5h4 e7e1 c1e1 e8e1 f1e1 c2c1q;attraction
4r3/1Npn1ppp/2p5/pp1k4/P2P4/1PP2K1P/6P1/3R4 b - -;b5a4 c3c4 d5e6 d1e1 e6f6 e1e8;skewer
3r4/1ppbq3/p1n1p1Pk/4Pp2/3P4/2PB1N2/PP1N3Q/2K5 b - -;h6g7 h2h7 g7f8 h7h8;
r4r1k/1p5p/p1q1p3/6Q1/4p1p1/4P3/PPP2PK1/R6R b - -;c6d5 h1h7 h8h7 a1h1;attraction
r1b4r/p3Nppk/nb2p2p/1p6/1Pp1Nn1P/P7/1K2P1P1/3R1B1R b - h3;c8b7 e4g5 h6g5 h4g5 f4h3 h1h3;discoveredAttack
r3k3/pb1p1pr1/1p3q2/2p1P1n1/2P5/3P1Q2/PP4PP/4RRK1 w q -;f3f6 g5h3 g1h1 b7g2;pin`,
`1q4rk/1p3p1p/p3pPpQ/P7/5PP1/4pR2/1PP4P/6K1 b - -;e3e2 h6h7 h8h7 f3h3;attraction
4r2k/2pq1p2/pp1p1P1P/3PbnQ1/PPP1N3/8/5P2/5K1R b - -;e8g8 g5g7 g8g7 h6g7 h8g8 h1h8;doubleCheck
6k1/1p3qpp/2p5/3pP2n/8/2BP4/PPPKQ1R1/5r2 w - -;e5e6 f7f4 e2e3 f1d1 d2d1 f4e3;deflection
4B3/8/5p2/8/5k1p/8/3r1PK1/6N1 w - -;g1f3 h4h3 g2h3 f4f3;deflection
r2q1bnr/ppp2kpp/2np4/4P3/4P3/5Q2/PPP2PPP/RNB1K2R b KQ -;f7e6 f3f5 e6e7 c1g5 e7e8 g5d8;skewer
6rk/5Qpp/3Bp3/2Pp4/1P2n3/7P/3q4/5R1K b - -;d2h6 f7g8 h8g8 f1f8;attraction
4rr2/1bpq2p1/p4pnk/1p1Pp1N1/4P2P/P1N2QP1/1P3P2/2K3RR b - -;f6g5 h4g5 h6g5 h1h5;doubleCheck
r6k/6pp/b2Q4/p2P4/7q/5P2/1Pr3PP/3RR1K1 w - -;d6a6 h4f2 g1h1 f2g2;
r4rk1/ppqn1p1p/2pb2PB/3p4/3P4/2nB3P/PPP1NP2/R3K1R1 b Q -;f8e8 g6h7 g8h8 h6g7;doubleCheck
r3k2r/pb2q1bp/1p1ppnp1/1Nn5/8/3B1N1P/PPPB1PP1/R2QR1K1 b kq -;c5d3 e1e6 e7e6 b5c7 e8d7 c7e6;fork
8/7p/2p1kp2/1pBb4/1P3PPP/2K1P3/7R/2r5 w - -;c3d4 c1c4 d4d3 d5e4 d3e2 c4c2 e2d1 c2h2;skewer
3B1k2/5p2/p1Q1pPrp/7q/6p1/5PRn/PP3P1K/6R1 w - -;c6c8 h3f4 g3h3 h5h3;discoveredAttack
4r3/k1P5/1p1P4/pP3B2/P4Bp1/5bPp/5P1P/4rRK1 w - -;c7c8q e1f1 g1f1 f3g2 f1g1 e8e1;attraction
5rk1/pp4p1/3b3p/3p4/3Pq3/1Q2B2P/PP4P1/2R3K1 w - -;c1f1 d6h2 g1h2 f8f1;deflection
r1q2r2/pb1p1pk1/1pn2Npp/4Pp1Q/3p1P2/P1P3R1/2P3PP/R1B3K1 b - -;d7d6 h5h6 g7h6 g3h3 h6g7 h3h7;attraction
2Q2n1R/5kp1/4p3/1p1b4/8/PP6/K1P2q2/8 b - -;f8g6 c8e8 f7f6 h8f8 g6f8 e8f8 f6e5 f8f2;skewer
r3r1k1/1p1b1ppp/5n2/2pp4/n3pN2/2P1P1PP/1q1P1PBN/R2Q1RK1 b - -;a4b6 a1b1 b2a2 b1b6;skewer
r1b2rk1/p5p1/2pqp1P1/5p2/3pp3/2P1P3/PP1N1P2/R2QK2R b KQ -;d4e3 h1h8 g8h8 d1h5 h8g8 h5h7;attraction
2k5/2p4r/p3qn1p/4P1p1/5p2/3Qb3/PPP3PP/1K1R4 b - -;e6e5 d3a6 c8b8 d1d8;
6r1/p5pk/3qNr1p/5P2/1P4Q1/3p3P/6P1/3R2K1 b - -;f6f7 g4g6 h7h8 g6f7;fork
r1b3k1/ppp4p/4p1qb/8/1nPP4/P1N1P3/1P1Q1rP1/2KR1B1R w - -;d2f2 h6e3 f2e3 g6c2;sacrifice
3r3r/Bkp3p1/1p4qp/P4p2/3np3/2N3P1/4PPKP/Q4R2 b - -;b7a7 a5b6 a7b6 f1b1 b6c6 a1a6 c6d7 a6g6;doubleCheck
3r1k2/3q1p2/p2p2p1/2P2bP1/1p1Q1Ppr/8/P5B1/3R1RK1 b - -;d6c5 d4c5 f8g8 d1d7;discoveredAttack
7k/p3Qb2/1pp1N3/3q1r2/3P1p1P/P7/1PP2P2/2K3R1 b - -;d5e6 e7f8 f7g8 f8g7;
r1bq1r1k/1ppp2pp/p2b4/3QR1N1/8/1B6/Pp3PPP/R1B3K1 b - -;b2a1q d5g8 f8g8 g5f7;smotheredMate
6k1/1R3rp1/1R4n1/2K1p2p/4p2P/4P1B1/2r2PP1/8 w - -;c5b4 f7b7 b6b7 c2b2 b4c5 b2b7;skewer
7r/3k2pb/2Np3p/p1pB2qP/1p2Pp2/3P4/PPP2Q2/2K2R2 w - -;f2f4 h8f8 f4g5 f8f1 c1d2 h6g5;skewer
8/7k/1bBq1ppp/1P6/6n1/2Q3P1/1B3P1P/6K1 w - -;c3c4 b6f2 g1g2 g4e3 g2f2 e3c4;fork
r3kb1r/5ppp/p3p3/1p1q4/3BNn2/P7/1PP2PPP/R2Q1RK1 w kq -;f2f3 d5d4 d1d4 f4e2 g1h1 e2d4;fork
rnb1k2r/pp3ppp/2p2q2/2bp4/4n3/1B1N1P2/PPPP2PP/RNBQ1RK1 w kq -;g1h1 e4g3 h2g3 f6h6;sacrifice
4N3/pp5k/3p4/3Pp2P/4Pn2/5P2/Pr4b1/R2K2R1 w - -;e8d6 g2f3 d1e1 f4d3 e1f1 b2f2;exposedKing
6k1/5p2/4p2Q/8/3P2KP/8/5Pq1/8 w - -;g4h5 g2f3 h5g5 f3f5;
1r3rk1/ppq1bpp1/2n1pn1p/P2p4/3P3B/2PB1Q2/3N1PPP/RR4K1 b - -;c6a5 h4g3 e7d6 g3d6 c7d6 a1a5;skewer
R7/p1k5/P6R/1r1p4/5n2/6b1/8/5K2 b - -;b5a5 a8a7 c7b8 a7b7 b8c8 h6h8;exposedKing
5k1r/2p2p2/1pBb1Qp1/p2N4/3P3r/P3P2P/1P2qPK1/2R4R w - -;c1e1 h4g4 h3g4 e2g4 g2f1 h8h1;deflection
6rk/pbb2prp/4pQ2/8/3p1P1N/7R/PPq1N1PP/4R2K b - -;d4d3 h4g6 f7g6 h3h7 h8h7 f6h4;pin
8/5p1k/5Qpp/p3p3/P7/5P2/1q2K1PP/2R5 w - -;e2d3 e5e4 f3e4 b2f6;discoveredAttack
r1b1k2r/1pp1bpp1/4p3/p3P3/3q4/P1NP2p1/1P1BBPP1/R2Q1RK1 w kq -;d2e3 h8h1 g1h1 d4h4 h1g1 h4h2;attraction
2b1k2r/p3ppb1/1rpp2p1/q2nP1Np/2pP1P2/2N1B3/PPPQ2PP/KR5R w k -;c3d5 a5a2 a1a2 b6a6 d2a5 a6a5;attraction
2r4k/3RR1p1/4B2p/p7/8/p6P/1P3r2/1K6 w - -;e7g7 f2b2 b1a1 c8c1;`,
`5k2/3p4/6p1/5p1r/1P1n4/P2R1P1K/5P1P/5R2 w - -;h3g3 d4e2 g3g2 e2f4 g2h1 f4d3;fork
r1bq1rk1/ppp1bppp/2n2n2/3Np1B1/2B1P3/5N2/PPP2PPP/R2QK2R b KQ -;f6e4 d5e7 c6e7 d1d8 f8d8 g5e7;discoveredAttack
6k1/b5n1/P1Np2q1/2pPpp2/1p3n1p/1P5P/R2Q1Pr1/R3NK2 w - -;e1f3 g2g1 f3g1 g6g2 f1e1 g2g1;deflection
5r1k/2r5/p2q1pQ1/1p1Pp3/4P3/P3b1NP/1P4P1/5R1K b - -;c7g7 g6g7 h8g7 g3f5 g7g8 f5d6;fork
3r4/1p2R1k1/p1b2p2/3P1Ppr/P1p2q2/2P3R1/6K1/3Q4 b - -;g7h6 d1h5 h6h5 e7h7;attraction
r3k2r/pp2bnpp/1qb1p3/3pPpP1/3P3N/P1N4P/1P3P2/R1BQ1RK1 b kq -;f7g5 c1g5 e7g5 d1h5 e8d7 h5g5;fork
4R3/pp3k2/2p4Q/3p1b2/3P4/PK6/2rr4/7R w - -;h1f1 c2b2 b3a4 d2d4 a4a5 b2b5;
r2qkbnr/pp4pp/1np1Pp2/3p1N2/3P1B2/7P/PP2QPP1/RN2K2R b KQkq -;b6c8 f5g7 f8g7 e2h5 e8f8 h5f7;sacrifice
r1br2k1/ppp1qppp/3b4/8/3QB3/2P2P2/PP4PP/R1BR2K1 w - -;d4f2 d6h2 g1h2 d8d1;discoveredAttack
5rk1/p5pp/3p2r1/2pPp3/P1N1QnPq/5PR1/1PP4P/6RK w - -;c2c3 h4h2 h1h2 g6h6 g3h3 h6h3;attraction
7r/1k3p2/p3q2r/1p1p3p/3P3R/5QP1/PP4P1/1K5R w - -;h4h5 e6g6 b1a1 h6h5;intermezzo
5rk1/p4pbp/2p3p1/1q2rp2/4N3/3P1Q1P/PPP2PP1/1R2R1K1 w - -;e4d6 e5e1 b1e1 b5b4 c2c3 b4d6;fork
6k1/5ppp/7q/1p6/1Pp5/P1Q2PPn/4r2P/B4R1K w - -;c3d4 e2h2 h1h2 h3f4 h2g1 f4e2 g1g2 e2d4;fork
r5rk/1b1qb1pn/p1n4p/1p2pPP1/3pP3/3PBNQ1/PP1NBK2/R6R w - -;f3e5 d4e3 f2g2 c6e5;intermezzo
r1b2rk1/pp2Bppp/1q6/2p5/3bn3/1B6/PP4PP/RN1Q1R1K w - -;e7f8 e4g3 h2g3 b6h6 d1h5 h6h5;sacrifice
r7/pp1nbk2/2p1R1qr/3p2pp/1P1N3P/P5P1/2P4K/R2Q4 b - -;g6g7 e6e7 f7e7 d4f5 e7f8 f5g7;fork
7k/8/6R1/1p5p/3b3p/pP1Q4/P5P1/2q4K w - -;h1h2 c1g1 h2h3 g1h1;
6k1/1p1q4/p2p4/2pP1p2/P2r2p1/2N4P/1PQ2P2/6RK w - -;h3g4 d7h7 h1g2 d4g4 g2f3 g4g1;skewer
3q1r2/1R1b1pk1/p2p2p1/2pPp2r/2P1P1P1/P2B1Q2/4KR2/8 b - g3;h5h4 b7d7 d8d7 f3f6 g7h6 f6h4;fork
rnq2rk1/pR3p1p/5bp1/3P4/b1B5/1QP2P2/P3N1PP/2B2RK1 w - -;b7b8 c8c5 g1h1 a4b3;intermezzo
3rk3/2p3RQ/6p1/pN6/np2PK2/8/P2q4/7R w - -;f4e5 d2g5 e5e6 a4c5;
8/p3Bp1p/6pk/1p1KP3/6PP/8/3b4/8 b - -;g6g5 e7f8 h6g6 h4h5;
rnb1q2r/ppp1bk1p/5n2/4P3/5Qp1/8/PPP2PPP/RNB1K1NR w KQ -;e5f6 e7b4 e1d1 e8e1;doubleCheck
5rk1/1b2br1p/2q3pP/p1p3P1/8/P1Q1NR2/1PP5/1K3R2 b - -;e7g5 c3g7 f7g7 f3f8;deflection
4rr2/1pqb2kp/p4pp1/2pP4/P1B2RP1/1PN1nR2/2PQ3P/6K1 b - -;d7g4 f3e3 c7f4 e3e7 e8e7 d2f4;discoveredAttack
2r3k1/p4ppp/1p2p3/1Pq1P3/Pp3P2/1P4P1/3Q2BP/3R2K1 w - -;d2d4 c8d8 d4c5 d8d1 g1f2 b6c5;skewer
6k1/5pp1/p3pb1p/8/1q1r4/3B1QP1/7P/5R1K b - -;b4c3 d3h7 g8h7 f3c3;discoveredAttack
5rk1/1pR5/3PB1pp/p3B1p1/8/P5KP/3qp3/8 b - -;f8f7 c7c8 g8h7 c8h8;pin
3r1rk1/1p3ppp/p2p4/3NpP2/3n1q2/3Q4/PPP1BP2/1K5R b - -;f4f2 d5e7 g8h8 h1h7 h8h7 d3h3 f2h4 h3h4;attraction
4r3/8/8/1p3k1p/6p1/1P3pK1/P4P1N/5B2 w - -;f1b5 h5h4 g3h4 e8h8 h4g3 h8h3;attraction
rn3rk1/3bppb1/3p1np1/1ppP2Bp/1q2P2P/2NB1P2/PP1QN1P1/1K1R3R w - -;c3b5 d7b5 d2b4 b5d3 d1d3 c5b4;intermezzo
3q1rk1/1p2pp1p/1p1p2p1/1B1P4/1P1bPP2/7P/P1P3K1/2Q2R2 b - -;e7e5 c2c3 d4c3 c1c3;trappedPiece
5rk1/p5pp/1pPP4/4p3/2P1q3/4b3/P3Q1PP/3R3K b - -;f8f2 e2f2 e3f2 d6d7 e4c6 d7d8q;promotion
r5r1/p3k2p/4p3/1p1bP3/1P6/2P2p1P/1PKN3P/5RR1 w - -;d2f3 d5f3 g1g8 f3e4 c2d2 a8g8;intermezzo
r2q1rk1/p3bp1p/1p2p1p1/3n3R/8/2BB3Q/PP3PPP/R5K1 b - -;g6h5 d3h7 g8h7 h3h5 h7g8 h5h8;attraction
2kr2nr/1bp2ppp/pp1b2n1/7q/5P2/2NBBN2/PPP1Q1PP/2R2R1K b - -;d6f4 d3g6 h7g6 e3f4;capturingDefender
4rbk1/1r3p1p/3qpBp1/1p6/7Q/2P1R3/1P3PPP/4R1K1 b - -;f8e7 h4h7 g8h7 e3h3 h7g8 h3h8;attraction
4q2k/p4prp/5p2/7R/1b1P4/2N2Q1R/PP3KPP/4r3 w - -;c3d5 e1f1 f2f1 e8e1;attraction
r5rk/5Qpp/4P1n1/2B2p2/3P1Pq1/8/6B1/5RK1 b - -;g8f8 c5f8 a8f8 f7f8 g6f8 e6e7;sacrifice
6k1/5pp1/7p/4Pn2/1p2NP1P/6Pr/5K2/6R1 b - -;f7f6 f2g2 h3g3 e4g3;trappedPiece`,
`r4q1k/1b4bp/4Q2N/p7/Pp6/3Pp3/1PP3PP/5RK1 b - -;e3e2 f1f8 a8f8 e6g8 f8g8 h6f7;smotheredMate
2r3k1/pp3pb1/1q4p1/4P2p/1P1n1Pn1/P1N5/1Q4BP/4RRK1 w - -;c3d5 d4e2 g1h1 b6g1 f1g1 g4f2;smotheredMate
r5r1/p4p1k/1qpp1P1p/4pR1Q/1p2P3/3P1N2/PPn3PP/7K b - -;b6f2 f3g5 g8g5 h5f7 h7h8 f5f2;pin
rnbr3k/pp2pQ1p/1q4p1/8/2BbN3/1P6/P4PPP/3R1RK1 b - -;b8c6 e4g5 d4g7 f7g8 d8g8 g5f7;smotheredMate
4r2k/pp6/1qp3Np/3p4/7P/P7/1b4Q1/1K4R1 b - -;h8h7 g6f8 e8f8 g2g6 h7h8 g6h6;deflection
4Qbk1/p4p1p/1p4p1/1Ppq4/P4B1P/6PK/3r1P2/4R3 b - -;d2f2 e8f8 g8f8 f4h6 f8g8 e1e8;attraction
2rq1rk1/1p1bbpp1/p2p1n1p/4pP2/4P1P1/P1NPBN1P/1P3Q2/R3K2R b KQ g3;d8a5 e3b6 c8c3 b6a5;trappedPiece
r1bqkb1r/1pp2B1p/p1n2nN1/7Q/3Pp3/8/PPP2PPP/RNB3K1 b kq -;e8f7 g6e5 f7e6 h5f7 e6d6 e5c4;doubleCheck
6r1/4rqpk/2pbp3/p1pp3Q/P3PpN1/1P1P1PR1/2P5/1K5R b - -;f7h5 g4f6 g7f6 h1h5;pin
2rqkb1r/1b1p1p2/p1n1Pn1p/1p1N3Q/5B2/6P1/PPP2PBP/R3R1K1 b k -;f6h5 e6d7 e8d7 g2h3 f7f5 h3f5;doubleCheck
8/pp4rk/7r/2Pp1p2/3P4/2q5/P4PPQ/1R3RK1 w - -;h2e5 g7g2 g1g2 c3h3 g2g1 h3h1;attraction
2r3k1/R4bp1/2p4p/1p6/5N2/6PP/1PQ2PK1/4q3 b - -;b5b4 a7f7 g8f7 c2f5 f7e7 f5c8;fork
rn1q1r2/3bbk2/2p1p1N1/p2pP2Q/3P3P/5N2/P4PP1/5K2 b - -;f8g8 g6h8 f7g7 h5g6 g7h8 g6h6;doubleCheck
k5r1/ppq5/2p1Bn1Q/3p4/P7/1P4nP/2P3PK/4RR2 w - -;f1f6 g3f1 h2g1 c7h2 g1f1 h2g2;doubleCheck
r1b1k3/1pnp1p2/p1n1pB2/4P2p/2P1N2b/N6B/1P6/1K4R1 b q -;h4f6 g1g8 e8e7 e5f6;intermezzo
6k1/R3R2p/6p1/4Kp2/2p5/7P/5rr1/8 b - -;f2e2 e5f6 e2e7 a7a8 e7e8 a8e8;sacrifice
2k3r1/1p3q1p/pPp2B1Q/P1PbR3/3P4/8/8/6K1 w - -;g1f2 g8g6 h6h3 c8b8 f2e1 g6f6;pin
r2q4/2p5/pb1p4/np1P4/3k1Q2/7P/PP3PP1/4R1K1 b - -;d4d5 f4e4 d5c5 b2b4;
1r2r3/4Q1pp/1q3n1k/3pR3/5PP1/3B1K2/P1P4P/8 b - g3;e8e7 e5h5 f6h5 g4g5;sacrifice
r2q2k1/2p2pp1/7p/8/3N1n2/2Q5/1P3PPP/1R4K1 w - -;b1e1 d8d4 c3d4 f4e2 g1f1 e2d4;attraction
5r1k/pp4pp/7r/3Q1p1q/3PpR2/2P1P3/PP4P1/5RK1 w - -;f4f5 h5h2 g1f2 f8f5 d5f5 h6f6 f5f6 g7f6;pin
r1b3k1/ppp3bp/4pr2/3Ppp2/2P1Pn1q/2N1BB2/PP3P1P/R2Q2RK w - -;d1d2 h4h2 h1h2 f6h6 f3h5 h6h5 h2g3 h5h3;attraction
5rk1/1b4pp/p1pbp2q/1p6/2pPB3/P1P2N2/1P3PP1/R2Q1RK1 w - -;d1d2 d6h2 f3h2 h6d2;deflection
5rk1/rb1pqp1p/p1nR2pn/4P1N1/Pp2QP2/1B6/1P4PP/5RK1 b - -;c6d8 d6g6 g8h8 g6g8 f8g8 e4h7;pin
1b4rk/4R1p1/r1b2B1p/7N/4p1R1/4P2P/5PP1/6K1 b - -;g7f6 e7h7 h8h7 h5f6 h7h8 g4g8;fork
4r3/p3k1pp/1q1Np3/3pP3/Q7/3p4/P1p3PP/5R1K b - -;e8f8 f1f7 f8f7 a4e8;sacrifice
6k1/Qp1q2pp/2pr2n1/8/1P2P3/P5P1/1R1N1P1P/6K1 w - -;d2c4 d6d1 g1g2 g6h4 g3h4 d7g4;sacrifice
r3br2/pp4pp/1kp1P3/4B1b1/2B5/1R5P/PP1R2P1/2K5 b - -;b6c5 e5d6 c5c4 b3b4;fork
7k/2p4n/3p3r/qr1Pp1p1/p3P1P1/P2K1P2/2P1QN2/7R w - -;h1h6 b5d5 e4d5 a5d5 d3c3 d5d4;sacrifice
r7/pp6/2p4b/4pQ1k/3pN3/8/PP2K2P/n1q5 b - -;h6g5 e4f6 h5h6 f5h7;
rr3bn1/3q1b1k/5p2/n3pP1N/1p1pP1QP/1ppP4/P1P3RN/R1B2BK1 b - -;b3b2 g4g8 f7g8 h5f6 h7h8 g2g8;fork
1r2r1k1/bb1R1p1p/p2Rp1p1/1p6/qBp1PP2/P1P2BP1/1P1Q3P/7K w - -;f3d1 a4d1 d2d1 b7e4 d1f3 e4f3;pin
1R6/1p1k1p2/2p2B2/2pr2P1/r7/4Pb2/P4P2/R3K3 b Q -;a4a2 b8d8 d7c7 a1a2 d5d8 f6d8;intermezzo
2r1r1kb/5q2/p2p2p1/1p1P2B1/2n1P3/8/P1Q1B2R/5R1K b - -;c4e3 h2h8 g8h8 c2b2 f7g7 g5f6;pin
7r/2p1k3/1p2pq2/4n3/8/2P3P1/PP3PQ1/R3R1K1 w - -;a1d1 e5f3 g1f1 h8h2 g2h2 f3h2;fork
1k4rr/ppp2pQ1/3p1n2/3P4/1P2P2q/5P2/PBB3P1/1R3RK1 w - -;g7f6 g8g2 g1g2 h4h2;attraction
2r3r1/3b1p1k/p2p1p1p/2qPp3/1p2P2N/3Q3P/P1P2PPK/2R2R2 w - -;d3a6 d7b5 a6b7 c8c7;fork
2kr2r1/1pp2p1p/p6b/7q/3P1p1Q/2P2b2/PP2BPPP/R4RK1 w - -;h4h5 g8g2 g1h1 g2g1 h1g1 d8g8 h5g6 g8g6;doubleCheck
2kr3r/ppqn1p2/2p1bn2/3p1N2/3P2p1/2NB1Q2/PPP2PP1/2KRR3 w - -;f3e2 e6f5 d3f5 c7f4 c1b1 f4f5;fork
r1b2r1k/pp2p1bp/5pp1/4P3/3q1P2/1P2NN2/1P2Q1PP/2R2RK1 b - -;d4f4 c1c4 f4h6 c4h4 h6h4 f3h4;trappedPiece`
];
