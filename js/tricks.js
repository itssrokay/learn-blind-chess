/* Learning tricks for the Tips & tricks corner. Generated from Codex's research in
   handoffs/2026-12-10-claude-to-codex-learning-tricks.md (tables per skill, Top 3 per skill).
   Edit here directly; each trick: id, name, how, ex (worked example), diff, speed, conf, src [[label,url]]. */
(function () {
  const SKILLS = [
 {
  "key": "colour",
  "n": 1,
  "title": "Square colour",
  "intro": "Know whether a square is light or dark without looking.",
  "drills": [
   [
    "Square colour",
    "drill.html?d=colour"
   ]
  ],
  "demo": "colour",
  "top": [
   "C2",
   "C1",
   "C7"
  ],
  "tricks": [
   {
    "id": "C1",
    "name": "Add file and rank",
    "how": "Number the files a=1 to h=8. Add the rank. Even means dark and odd means light. Keep a1 dark as your sanity check.",
    "ex": "e5 = 5+5 = 10, dark. e6 = 5+6 = 11, light.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Lichess colour thread",
      "https://lichess.org/forum/general-chess-discussion/how-to-remember-color-of-the-square"
     ],
     [
      "Chess.com forum",
      "https://www.chess.com/forum/view/community/memorization-of-square-colors"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C2",
    "name": "CAGE, then match",
    "how": "C, A, G and E are the odd files. All others are even. Match the file and rank parity for dark. Mixed parity gives light.",
    "ex": "e5 is odd with odd, dark. f5 is even with odd, light. b6 is even with even, dark.",
    "diff": "Easy",
    "speed": "Immediate",
    "src": [
     [
      "CAGE mnemonic",
      "https://www.reddit.com/r/chess/comments/13b6gkr/"
     ],
     [
      "Hindi explanation, 4:44–5:10",
      "https://www.youtube.com/watch?v=QyG5rE2pDzY&t=284s"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C3",
    "name": "Light on your right",
    "how": "Set the board so the corner at your right hand is light. Learn the two named right corners before using them as anchors.",
    "ex": "White’s right corner is h1. Black’s right corner is a8. Both are light.",
    "diff": "Easy",
    "speed": "Immediate",
    "src": [
     [
      "FIDE, article 2",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Spanish federation rules",
      "https://feda.org/feda2k16/wp-content/uploads/LEYES-2018-bilingues.pdf#page=4"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C4",
    "name": "Queens on their own colours",
    "how": "Remember the queen’s starting file is d for both sides. In the starting position, each queen stands on her own colour. Use either as a nearby colour anchor.",
    "ex": "d1 is light, d8 dark. e1 is one step from d1, so it is dark.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Levenfish, Russian textbook",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ],
     [
      "Chess.com setup mnemonic",
      "https://www.chess.com/blog/CurSofa/how-to-set-up-a-chessboard-correctly"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C5",
    "name": "Learn the two long lines",
    "how": "Name the two corner-to-corner diagonals and give each its colour. An equal step along file and rank keeps the colour the same.",
    "ex": "a1–h8 is dark and includes e5. a8–h1 is light and includes e4.",
    "diff": "Easy",
    "speed": "Immediate on those lines",
    "src": [
     [
      "ChessTrainer diagonals",
      "https://chesstrainer.ai/learn/coordinates/diagonals/"
     ],
     [
      "Spanish rules",
      "https://feda.org/feda2k16/wp-content/uploads/LEYES-2018-bilingues.pdf#page=4"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C6",
    "name": "Two rank patterns",
    "how": "On rank 1 the dark files are a, c, e, g. Use those same files for dark squares on every odd rank. Swap the pattern for even ranks.",
    "ex": "On rank 7, g7 is dark. On rank 6 the dark files are b, d, f, h, so g6 is light.",
    "diff": "Easy",
    "speed": "Immediate if pattern is recalled",
    "src": [
     [
      "Chess.com discussion",
      "https://www.chess.com/forum/view/community/memorization-of-square-colors"
     ],
     [
      "Reddit rank pattern",
      "https://www.reddit.com/r/chessbeginners/comments/1u6gkfx/how_to_instantly_know_the_color_of_any_square/"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C7",
    "name": "Jump from a nearby anchor",
    "how": "Recall a corner, queen square or centre square. Travel diagonally to keep its colour, or one file or rank to flip it.",
    "ex": "d4 dark → f6 dark along a diagonal → f7 light by one rank.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Lichess colour discussion",
      "https://lichess.org/forum/general-chess-discussion/how-to-remember-color-of-the-square"
     ],
     [
      "Russian school material on alternating squares",
      "https://test-edu.tatar.ru/upload/storage/org5312/files/2_%20%D0%9A%D0%BD%D0%B8%D0%B3%D0%B0%202.pdf#page=82"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "C8",
    "name": "The board flip preserves colour",
    "how": "On an empty board you can use the square paired by a half turn as a second colour cue. Reverse the file and count the rank from the opposite end.",
    "ex": "e5 pairs with d4, both dark. h1 pairs with a8, both light. Their actual names remain distinct.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "FIDE board geometry",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Russian orientation guide",
      "https://szachmaty.pl/ru/shahmatnaya-doska/"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "C9",
    "name": "Give an awkward square a chess cue",
    "how": "Link a square you keep missing to a familiar piece or move. Keep just a few of these cues until the square itself brings the colour to mind.",
    "ex": "f7 is the pawn Scholar’s Mate targets. It lies on the light c4–d5–e6–f7 diagonal. Recall f7 directly next time.",
    "diff": "Easy",
    "speed": "Immediate once recalled",
    "src": [
     [
      "r/chess square associations",
      "https://www.reddit.com/r/chess/comments/13b6gkr/"
     ],
     [
      "Kavutskiy colour recall, 2:50",
      "https://www.youtube.com/watch?v=6w-f16kVz6k&t=170s"
     ]
    ],
    "conf": "Reported, example verified"
   },
   {
    "id": "C10",
    "name": "Give one square a colour image",
    "how": "If a tricky square still feels arbitrary, give it a picture with a colour you can recall. Try one association before committing to a whole board of images.",
    "ex": "Picture a dark elephant at e5. The elephant is a cue for e5 dark. C1 confirms the answer.",
    "diff": "Easy for one, hard for 64",
    "speed": "Immediate for learned images",
    "src": [
     [
      "r/chess word cues",
      "https://www.reddit.com/r/chess/comments/12cujp0/"
     ],
     [
      "Holden’s square-picture appendix",
      "https://johnden.org/chessmemorypalace/appendix-picture-notation"
     ]
    ],
    "conf": "Inference"
   }
  ]
 },
 {
  "key": "coords",
  "n": 2,
  "title": "Coordinates",
  "intro": "Name any square fast, from White’s side or Black’s.",
  "drills": [
   [
    "Find the square",
    "drill.html?d=find"
   ],
   [
    "Name the square",
    "drill.html?d=name"
   ]
  ],
  "demo": "flip",
  "top": [
   "O3",
   "O2",
   "O4"
  ],
  "tricks": [
   {
    "id": "O1",
    "name": "File first",
    "how": "Think of a file as a column and a rank as a row. Say the letter first and the number second. Keep the name fixed from both sides.",
    "ex": "e4 is where the e-file meets rank 4. It stays e4 from Black’s side.",
    "diff": "Easy",
    "speed": "Immediate",
    "src": [
     [
      "FIDE notation",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Hindi glossary",
      "https://mindzug.com/hi/glossary/chessboard"
     ],
     [
      "Spanish foundations",
      "https://learn.aqchess.com/es/courses/aq-chess-foundations-1-learn-to-play-chess/read-online"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "O2",
    "name": "Centre and corners",
    "how": "Learn the four corners and the four central squares before filling in the gaps. To locate a new square, move from the nearest landmark you know.",
    "ex": "The centre is d4, e4, d5, e5. f5 is one file toward h from e5.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "r/chess centre anchor",
      "https://www.reddit.com/r/chess/comments/1w5gh01/chess_coordinates/"
     ],
     [
      "Russian board lesson",
      "https://test-edu.tatar.ru/upload/storage/org5312/files/2_%20%D0%9A%D0%BD%D0%B8%D0%B3%D0%B0%202.pdf#page=82"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "O3",
    "name": "Back-rank piece map",
    "how": "The queen starts on d, the king on e. The pieces outside them are bishop, knight, rook in that order on each side. Use that map when a file feels slow.",
    "ex": "Starting on e1, the king’s outward neighbours are f1 bishop, g1 knight, h1 rook. On rank 8, Black’s king starts on e8.",
    "diff": "Easy",
    "speed": "Immediate or quick",
    "src": [
     [
      "Levenfish setup exercise",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ],
     [
      "Chess.com setup guide",
      "https://www.chess.com/blog/CurSofa/how-to-set-up-a-chessboard-correctly"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "O4",
    "name": "Mirror pairs",
    "how": "Learn a/h, b/g, c/f, d/e as file pairs. Pair ranks 1/8, 2/7, 3/6, 4/5. From Black's view, translate a screen row or column using these pairs.",
    "ex": "With Black at the bottom, third from left and second from bottom is f7. From White’s view those screen offsets would be c2.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "Levenfish’s Black-view exercise",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ],
     [
      "flipping thread",
      "https://www.reddit.com/r/chess/comments/1w8y7p5/how_did_you_memorize_the_squares_i_find_it_hard/"
     ],
     [
      "coordinate orientation",
      "https://szachmaty.pl/ru/shahmatnaya-doska/"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "O5",
    "name": "Black’s near row is 8",
    "how": "After a flip, reset two corners before reading anything else. Black’s bottom-left is h8 and bottom-right is a8. Count the rank downward from 8 as you move away.",
    "ex": "One step away and one step right from Black’s bottom-left h8 brings you to g7.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Russian beginner textbook",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ],
     [
      "Chess Stack Exchange on Black view",
      "https://chess.stackexchange.com/questions/2724/following-the-moves-from-the-black-s-point-of-view/2725"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "O6",
    "name": "Quadrants by halves",
    "how": "First decide whether the file is in a–d or e–h, and the rank in 1–4 or 5–8. Then place the square inside that quarter using its nearest edge or centre.",
    "ex": "c6 is in the a–d and 5–8 quarter. From Black’s side that’s in the near-right quarter.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Russian blindfold guide",
      "https://boardgammon.com/ru/blog/chess/shakhmaty-vslepuyu/"
     ],
     [
      "DarkSquares coordinates guide",
      "https://darksquares.net/learn/chess-coordinates"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "O7",
    "name": "Use a piece’s home or usual square",
    "how": "Attach a slow square name to a chess position you already know. Use that cue to identify a neighbour and then try it with the board flipped.",
    "ex": "g1 is White’s starting kingside knight. Its usual development square f3 is two ranks up and one file toward a.",
    "diff": "Easy",
    "speed": "Immediate once associated",
    "src": [
     [
      "r/chess landmarks",
      "https://www.reddit.com/r/chess/comments/13b6gkr/"
     ],
     [
      "beginner on f3",
      "https://www.reddit.com/r/chessbeginners/comments/12o3tuv/"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "O8",
    "name": "Spell files aloud",
    "how": "Use phonetic words while hearing or saying squares if two letter sounds blur together. Keep the rank as an ordinary number.",
    "ex": "Bravo four means b4 and Delta four means d4. The file word changes, while the number stays four.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Lichess Blind Mode phonetic formats",
      "https://lichess.org/page/blind-mode-tutorial"
     ],
     [
      "FIDE Appendix D",
      "https://handbook.fide.com/chapter/E012023"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "O9",
    "name": "Trace from a tactile edge",
    "how": "On a tactile board, locate the file and rank by touch and check with Braille labels when the board has them. Use the same named anchors in spoken-only practice.",
    "ex": "From marked h8, move one file toward a to find g8, then one rank toward 1 to reach g7.",
    "diff": "Easy with equipment",
    "speed": "Multi-step",
    "src": [
     [
      "Husain’s board, 5:05–5:59",
      "https://www.youtube.com/watch?v=mVMql8nXm4g&t=305s"
     ],
     [
      "US Chess adaptive boards",
      "https://new.uschess.org/news/just-rules-special-rules-q"
     ]
    ],
    "conf": "Inference from verified equipment"
   }
  ]
 },
 {
  "key": "diagonals",
  "n": 3,
  "title": "Diagonals",
  "intro": "See which squares share a diagonal, and where a line ends.",
  "drills": [
   [
    "Diagonal check",
    "drill.html?d=diag"
   ]
  ],
  "demo": "diag",
  "top": [
   "D1",
   "D3",
   "D4"
  ],
  "tricks": [
   {
    "id": "D1",
    "name": "Equal gaps",
    "how": "Compare the number of files between the squares with the number of ranks. For two distinct squares, equal gaps mean they share a diagonal.",
    "ex": "c1→h6 has gaps 5 and 5. c1→g7 has gaps 4 and 6. Only h6 is on the diagonal.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "DarkSquares Diagonals",
      "https://darksquares.net/train/diagonals"
     ],
     [
      "Spanish diagonal trainer",
      "https://chesstrainer.ai/es/learn/coordinates/"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "D2",
    "name": "Colour first",
    "how": "Rule out two different-colour squares right away. If the colours match, check the gaps before you decide.",
    "ex": "c1 dark and h5 light cannot share a diagonal. c1 and g7 are both dark but still fail the gap test.",
    "diff": "Easy",
    "speed": "Immediate for different colours",
    "src": [
     [
      "DarkSquares",
      "https://darksquares.net/train/diagonals"
     ],
     [
      "ChessTrainer.ai",
      "https://chesstrainer.ai/learn/coordinates/diagonals/"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "D3",
    "name": "Recite a line in both directions",
    "how": "Name each square on a familiar diagonal. Then start from the other endpoint and come back. Treat one letter change and one rank change as a matched pair.",
    "ex": "b1, c2, d3, e4, f5, g6, h7. Reverse to b1.",
    "diff": "Easy",
    "speed": "Quick for familiar lines",
    "src": [
     [
      "Rensch names whole diagonals, 3:28–3:42",
      "https://www.youtube.com/watch?v=c8_Rt_zW7Ys&t=208s"
     ],
     [
      "Levenfish",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "D4",
    "name": "Give each big diagonal a bishop",
    "how": "Anchor a1–h8 to a bishop on b2 or g7. Anchor a8–h1 to a bishop on g2 or b7. Each line keeps its colour all the way across.",
    "ex": "A bishop on g2 looks toward f3, e4, d5, c6, b7 and a8 on that ray. All are light.",
    "diff": "Easy",
    "speed": "Immediate for these lines",
    "src": [
     [
      "ChessTrainer diagonal guide",
      "https://chesstrainer.ai/learn/coordinates/diagonals/"
     ],
     [
      "DarkSquares board vision",
      "https://darksquares.net/blog/chess-improvement/board-vision-in-chess-drills-to-instantly-see-every-square"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "D5",
    "name": "End at the nearer edge",
    "how": "To find the endpoint in a direction, count how far the rank and file can each go. Take the smaller count, using it for both.",
    "ex": "d2 toward a and higher ranks can go 3 files left or 6 ranks up, so the edge is a5 after 3 diagonal steps.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "DarkSquares bishop geometry",
      "https://darksquares.net/train/diagonals"
     ],
     [
      "Levenfish diagonal exercises",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "D6",
    "name": "Two diagonal addresses",
    "how": "Number files 1–8. Along an upward-right diagonal, file minus rank stays constant. Along an upward-left diagonal, file plus rank stays constant.",
    "ex": "c1 and h6 both give file minus rank = 2. c5 and g1 both give file plus rank = 8.",
    "diff": "Medium",
    "speed": "Quick with number map",
    "src": [
     [
      "Equal-gap geometry",
      "https://darksquares.net/train/diagonals"
     ],
     [
      "ChessTrainer.ai",
      "https://chesstrainer.ai/learn/coordinates/diagonals/"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "D7",
    "name": "Find the crossing of two diagonals",
    "how": "Start at the named file on one line and read the rank. Or follow both named diagonals until you find their one shared square.",
    "ex": "e1–h4 meets g1–a7 at f2. The first line goes e1, f2, g3, h4. The second goes g1, f2, e3 and onward.",
    "diff": "Medium",
    "speed": "Multi-step",
    "src": [
     [
      "Levenfish intersection exercise",
      "https://ru.djvu.online/file/0MghGF8lYmG1r"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "D8",
    "name": "Use the short run as a landmark",
    "how": "Remember a diagonal you meet in normal play as a three- or four-square segment. Extend that segment by one file and one rank at each end.",
    "ex": "The Italian bishop on c4 points through d5 and e6 to f7. The line continues to g8. An occupied f7 stops the bishop there.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "r/chess bishop relationships",
      "https://www.reddit.com/r/chess/comments/1li8rzs/people_who_can_play_blindfolded_chess_what_do_you/"
     ],
     [
      "ChessTrainer diagonal guide",
      "https://chesstrainer.ai/learn/coordinates/diagonals/"
     ]
    ],
    "conf": "Reported, example verified"
   }
  ]
 },
 {
  "key": "knight",
  "n": 4,
  "title": "Knight",
  "intro": "List a knight’s jumps and find short knight routes.",
  "drills": [
   [
    "Knight hops",
    "drill.html?d=knight"
   ]
  ],
  "demo": "knight",
  "top": [
   "K1",
   "K3",
   "K6"
  ],
  "tricks": [
   {
    "id": "K1",
    "name": "Scan two pairs of directions",
    "how": "First take two files and one rank in every direction you can. Then take two ranks and one file. Leave off landing squares outside the board.",
    "ex": "g1 yields e2 from the first scan and f3, h3 from the second.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "DarkSquares knight method",
      "https://darksquares.net/learn/method/knight-moves"
     ],
     [
      "German Chess Federation",
      "https://www.schachbund.de/index.php/schachkurs-springer.html"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "K2",
    "name": "Diagonal then outward",
    "how": "Take one imaginary diagonal step. From there, take one straight step farther from the start along either axis. Those are two possible landing squares. Repeat in each quadrant.",
    "ex": "From d4 via e5, extend to f5 or e6. These are both knight jumps. Stepping back toward d4 would give the wrong shape.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "German Chess Federation, Variante 2",
      "https://www.schachbund.de/index.php/schachkurs-springer.html"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "K3",
    "name": "Check the colour of the next square",
    "how": "Each hop flips the colour. Use the colour to rule out a one-hop target, then confirm the L. In a longer route, different colours need odd hops and matching colours need even hops.",
    "ex": "d4 is dark, f5 light, so one hop is possible and the gaps confirm it. d4→f4 is same colour, so takes an even number, for example d4–e6–f4.",
    "diff": "Easy",
    "speed": "Immediate filter",
    "src": [
     [
      "German Chess Federation",
      "https://www.schachbund.de/index.php/schachkurs-springer.html"
     ],
     [
      "Knight-Distance",
      "https://chessprogramming.org/Knight-Distance"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "K4",
    "name": "Count the gaps, 1 and 2",
    "how": "Compare the two squares directly. A knight can jump between them exactly when one gap is one and the other is two. Inspect the destination for your own piece in a real position.",
    "ex": "d6→f5 gives 2 and 1. d6→f4 gives 2 and 2.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "DarkSquares knight method",
      "https://darksquares.net/learn/method/knight-moves"
     ],
     [
      "FIDE moves",
      "https://handbook.fide.com/chapter/E012023"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "K5",
    "name": "Corner, edge and centre checkpoints",
    "how": "Learn one corner, one edge and one centre pattern, then rotate or mirror the pattern when you can. Count the landing squares as a check.",
    "ex": "a1 has b3 and c2. g1 has e2, f3, h3. d4 has eight. A non-corner edge square can have three or four, depending on where it sits.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "German Chess Federation examples",
      "https://www.schachbund.de/index.php/schachkurs-springer.html"
     ],
     [
      "DarkSquares knight movement",
      "https://darksquares.net/learn/method/knight-moves"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "K6",
    "name": "Two-hop meeting square",
    "how": "Find the squares the start attacks and the squares the target attacks. A square shared by both gives a two-hop route, provided the start and target differ.",
    "ex": "a1 reaches b3, c2. d4 reaches both b3 and c2. So a1–b3–d4 and a1–c2–d4 both work. One hop fails the gap test.",
    "diff": "Medium",
    "speed": "Quick with known hop sets",
    "src": [
     [
      "Knight-Distance, fill",
      "https://chessprogramming.org/Knight-Distance"
     ],
     [
      "Kavutskiy on alternate routes, 4:02–4:28",
      "https://www.youtube.com/watch?v=6w-f16kVz6k&t=242s"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "K7",
    "name": "Bound the distance before trying a route",
    "how": "Each jump covers at most two files or ranks and at most three combined. Count a lower bound from those limits, round up, then adjust for colour. Confirm with an actual route.",
    "ex": "a1→h8 has 14 combined steps, so at least 5 hops. Same colour means at least 6. a1–c2–e3–g4–h6–f7–h8 gives 6.",
    "diff": "Hard",
    "speed": "Multi-step",
    "src": [
     [
      "Knight-Distance",
      "https://chessprogramming.org/Knight-Distance"
     ],
     [
      "Kavutskiy’s opposite-corner challenge, 4:51",
      "https://www.youtube.com/watch?v=6w-f16kVz6k&t=291s"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "K8",
    "name": "Memorize the corner trap",
    "how": "A corner and its one-step diagonal neighbour sit very close, but the knight needs four moves between them. Check the two possible first hops before trusting a central-board shortcut.",
    "ex": "a1→b2. First hops b3 and c2 are not one knight hop from b2. Matching colours require an even count. a1–c2–e3–d1–b2 gives four.",
    "diff": "Medium",
    "speed": "Immediate for the recalled case",
    "src": [
     [
      "Knight-Distance table",
      "https://chessprogramming.org/Knight-Distance"
     ],
     [
      "Spanish knight geometry feature",
      "https://elpais.com/ciencia/el-juego-de-la-ciencia/2025-03-21/la-reina-y-el-caballo.html"
     ]
    ],
    "conf": "Exact"
   }
  ]
 },
 {
  "key": "reach",
  "n": 5,
  "title": "Piece reach",
  "intro": "Rook, bishop and queen lines, blockers, king distance and the pawn’s square.",
  "drills": [
   [
    "Piece reach",
    "drill.html?d=reach"
   ]
  ],
  "demo": "rook",
  "top": [
   "P2",
   "P1",
   "P6"
  ],
  "tricks": [
   {
    "id": "P1",
    "name": "Rook plus bishop makes queen",
    "how": "Think of a rook as four straight directions and a bishop as four diagonal directions. A queen gets both. Select the direction before tracing a line.",
    "ex": "From d4, d7 and g4 are rook directions, g7 is a bishop direction, and f5 is neither. A queen can follow the first three on an empty board.",
    "diff": "Easy",
    "speed": "Immediate",
    "src": [
     [
      "FIDE move rules",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Russian geometry guide",
      "https://arslanovchess.com/articles/shahmatnaya-kletka"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "P2",
    "name": "Stop at the first piece",
    "how": "Trace one square at a time toward the target. You can land on an enemy blocker by capturing it. A friendly blocker and every square beyond it are unavailable.",
    "ex": "Rook d4 and own pawn d6. The rook can go to d5, but not d6 or d7. With an enemy pawn on d6, d6 is a capture and d7 remains blocked.",
    "diff": "Easy",
    "speed": "Quick or multi-step",
    "src": [
     [
      "FIDE articles 3.1–3.6",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Lichess rays",
      "https://lichess.org/page/blind-mode-tutorial"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "P3",
    "name": "Two lines meet for a bishop route",
    "how": "On an otherwise empty board, a bishop can reach a different square of the same colour in at most two moves. If they share no diagonal, look for a crossing between their diagonal lines.",
    "ex": "d7→b5→f1 or d7→h3→f1 are valid two-move routes. d7 and f1 are both light.",
    "diff": "Medium",
    "speed": "Quick with familiar lines",
    "src": [
     [
      "Kavutskiy, 5:20–5:59",
      "https://www.youtube.com/watch?v=6w-f16kVz6k&t=320s"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "P4",
    "name": "Rook route by a rectangle corner",
    "how": "When the rook and its target share neither file nor rank, combine one square’s file with the other’s rank to get the turning point on an empty board.",
    "ex": "b2→g2→g6 or b2→b6→g6. If a blocker occupies a route, check the other route separately.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "FIDE rook move",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Lichess scans files and ranks",
      "https://lichess.org/page/blind-mode-tutorial"
     ]
    ],
    "conf": "Exact deduction"
   },
   {
    "id": "P5",
    "name": "King distance is the larger gap",
    "how": "On an empty, unattacked board, compare file and rank gaps. Take the larger. Use diagonal steps to reduce both until only one gap is left.",
    "ex": "a1→d3 has gaps 3 and 2, so three moves. a1–b2–c3–d3 is one shortest route.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Chebyshev distance applied to chess",
      "https://en.wikipedia.org/wiki/Chebyshev_distance"
     ],
     [
      "FIDE king move",
      "https://handbook.fide.com/chapter/E012023"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "P6",
    "name": "Draw the pawn’s square",
    "how": "For a lone unprotected passed pawn, draw a square from the pawn to promotion and sideways toward the defending king. The king catches it if already inside, or if it can enter on its turn.",
    "ex": "White pawn c4 with king far away. The square toward the kingside is c4–g8. With White to move, a black king on g4 catches it. A black king on h4 is too far.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "Chess.com Square Rule",
      "https://www.chess.com/terms/square-rule-chess"
     ],
     [
      "Spanish rule and side-to-move examples",
      "https://www.chesslab.academy/es/finales/regla-del-cuadrado/"
     ]
    ],
    "conf": "Exact under stated conditions"
   },
   {
    "id": "P7",
    "name": "Shrink the pawn’s square for the first double step",
    "how": "If a pawn can push two squares on its first move, count the race as if it starts one square nearer promotion. Check that the path is clear and consider whose turn it is.",
    "ex": "A clear c2→c4 followed by c5, c6, c7, c8 needs five pushes. Use a five-step square from c3. Counting six single pushes gives the defender an extra turn.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "Spanish rule and first push",
      "https://www.chesslab.academy/es/finales/regla-del-cuadrado/"
     ],
     [
      "FIDE pawn move",
      "https://handbook.fide.com/chapter/E012023"
     ]
    ],
    "conf": "Exact under stated conditions"
   },
   {
    "id": "P8",
    "name": "Pawn arrow and capture fork",
    "how": "Point a pawn toward its promotion rank. Its two attack squares are one file aside and one rank forward. Its straight push and diagonal attacks answer different questions.",
    "ex": "White e4 attacks d5 and f5 and can push to an empty e5. Black e4 attacks d3 and f3 and can push to an empty e3.",
    "diff": "Easy",
    "speed": "Immediate",
    "src": [
     [
      "FIDE pawn rules",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Chess.com pawn guide",
      "https://www.chess.com/terms/chess-pawn"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "P9",
    "name": "Find the only blocker",
    "how": "If two long-range pieces line up, scan the squares between them. When there is one blocker, imagine removing it and check whether the ray would hit the target.",
    "ex": "White bishop b2, white knight d4 and black rook f6. Moving the knight to e2 clears b2–c3–d4–e5–f6.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "Lichess discovered attacks",
      "https://lichess.org/practice"
     ],
     [
      "Rensch on changes in defenders, 7:12",
      "https://www.youtube.com/watch?v=c8_Rt_zW7Ys&t=432s"
     ]
    ],
    "conf": "Exact for geometry"
   }
  ]
 },
 {
  "key": "hold",
  "n": 6,
  "title": "Holding a position",
  "intro": "Keep a whole position in your head without a picture of every square.",
  "drills": [
   [
    "Flash position",
    "drill.html?d=flash"
   ]
  ],
  "demo": null,
  "top": [
   "H1",
   "H3",
   "H4"
  ],
  "tricks": [
   {
    "id": "H1",
    "name": "Learn a familiar group as one unit",
    "how": "Give a small group a chess meaning first. Then pin down its actual squares so you can rebuild it without assuming that every example is the same.",
    "ex": "After normal White kingside castling, a familiar group is Kg1, Rf1, pawns f2/g2/h2 if those pawns stayed home. If h3 was played, include that exception.",
    "diff": "Easy",
    "speed": "Quick for familiar groups",
    "src": [
     [
      "Chase and Simon",
      "https://gwern.net/doc/psychology/chess/1973-chase.pdf"
     ],
     [
      "Gobet and Simon",
      "https://www.sciencedirect.com/science/article/pii/S0010028596900110"
     ],
     [
      "Gobet demo, 18:14",
      "https://www.youtube.com/watch?v=2pd6xtEAaJE&t=1094s"
     ]
    ],
    "conf": "Reported and research-supported"
   },
   {
    "id": "H2",
    "name": "Anchor on the kings",
    "how": "Start from each king’s square. Add one or two nearby pieces and pawn positions. Focus on one group at a time when checking a local question.",
    "ex": "With White Kg1, Rf1 and g2 pawn, recall g1 first, then that the rook is one file toward a and the pawn one rank up.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Gareyev on retaining patterns",
      "https://en.chessbase.com/post/the-blindfold-king-vs-the-machine"
     ],
     [
      "r/chess on local regions",
      "https://www.reddit.com/r/chess/comments/1li8rzs/people_who_can_play_blindfolded_chess_what_do_you/"
     ]
    ],
    "conf": "Inference from player strategies"
   },
   {
    "id": "H3",
    "name": "Carry a list of piece–square pairs",
    "how": "If a picture feels fuzzy, keep brief position facts as words or as known locations. Group by side, say squares explicitly, and replace an entry when that piece moves.",
    "ex": "White: Kg1, Rf1. Black: Kg8, Bb7. After the black bishop moves to a8, replace Bb7 with Ba8 and keep the three unchanged pieces.",
    "diff": "Easy for a few pieces",
    "speed": "Quick for a few pieces",
    "src": [
     [
      "Koltanowski interview",
      "https://www.blindfoldchess.net/blog/2009/04/koltanowski-and-binet/"
     ],
     [
      "Lichess accessible piece lists",
      "https://lichess.org/page/blind-mode-tutorial"
     ],
     [
      "Pruess, 15:33",
      "https://www.youtube.com/watch?v=9EYGJ4IGfWg&t=933s"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "H4",
    "name": "Remember a relation and its coordinates",
    "how": "Tie two locations together through an attack or defence. Remember the squares as well so you can recover either piece independently.",
    "ex": "White Nf4 protects White Bd5. A question about d5 can cue f4, and a question about f4 can cue d5.",
    "diff": "Medium",
    "speed": "Quick once familiar",
    "src": [
     [
      "Rensch defender exercise, 6:55",
      "https://www.youtube.com/watch?v=c8_Rt_zW7Ys&t=415s"
     ],
     [
      "follow-up piece relation research",
      "https://doi.org/10.1371/journal.pone.0118756"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "H5",
    "name": "Use a zone and its exception",
    "how": "Group pieces by a region, then name the odd detail that separates a position from similar ones you’ve seen.",
    "ex": "White king g1 with f2 and g2 pawns. Use the usual shield as a cue and keep “h-pawn on h3” as the exception.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Chess templates",
      "https://www.sciencedirect.com/science/article/pii/S0010028596900110"
     ],
     [
      "Gareyev on distinctive positions",
      "https://en.chessbase.com/post/the-blindfold-king-vs-the-machine"
     ]
    ],
    "conf": "Inference"
   },
   {
    "id": "H6",
    "name": "Assign a picture to a square",
    "how": "Give a handful of hard squares unique, familiar images. If trying all 64, rehearse the two-way mapping before you use it to remember any piece placements.",
    "ex": "Make e5 an elephant and f6 a fountain. A knight at the elephant means “knight on e5.” A knight at the fountain means “knight on f6.”",
    "diff": "Medium for a few, hard for 64",
    "speed": "Immediate for a learned mapping",
    "src": [
     [
      "Holden’s former square-picture system",
      "https://johnden.org/chessmemorypalace/appendix-picture-notation"
     ],
     [
      "Art of Memory square-image discussion",
      "https://forum.artofmemory.com/t/what-methods-exist-for-chess/27255/1"
     ]
    ],
    "conf": "Inference for these images"
   },
   {
    "id": "H7",
    "name": "Walk a palace for one snapshot",
    "how": "Pick an ordered route through familiar places. Store piece or colour images at the places assigned to selected squares, and walk the same route to recover the position.",
    "ex": "Let the first place stand for g1 and the second for f1. A white crown at the first and white tower at the second recall Kg1 and Rf1.",
    "diff": "Hard",
    "speed": "Multi-step",
    "src": [
     [
      "Art of Memory chess example",
      "https://forum.artofmemory.com/t/what-methods-exist-for-chess/27255/1"
     ],
     [
      "method-of-loci study on word recall",
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC5439266/"
     ]
    ],
    "conf": "Inference for this example, limited chess evidence"
   },
   {
    "id": "H8",
    "name": "Use the opening as a retrieval cue",
    "how": "If a piece or pawn is missing from your mental position, recall which familiar opening you actually played, then check its last relevant move.",
    "ex": "After 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6, remember the Ruy Lopez with ...a6. That move places Black’s a-pawn on a6 and clears a7.",
    "diff": "Medium",
    "speed": "Quick for known lines",
    "src": [
     [
      "Pruess on Ruy Lopez landmarks, 18:38",
      "https://www.youtube.com/watch?v=9EYGJ4IGfWg&t=1118s"
     ],
     [
      "Koltanowski on early positions",
      "https://www.blindfoldchess.net/blog/2009/04/koltanowski-and-binet/"
     ]
    ],
    "conf": "Reported"
   }
  ]
 },
 {
  "key": "moves",
  "n": 7,
  "title": "Following moves",
  "intro": "Read a move, apply it, and keep the position right.",
  "drills": [
   [
    "Follow the moves",
    "drill.html?d=follow"
   ],
   [
    "Stale board",
    "drill.html?d=stale"
   ]
  ],
  "demo": "whichknight",
  "top": [
   "M2",
   "M5",
   "M3"
  ],
  "tricks": [
   {
    "id": "M1",
    "name": "Read the destination, then find the mover",
    "how": "Read the destination square first. Then identify the piece symbol and find the only legal piece that can reach it. An unlabelled piece in a move like e4 is a pawn.",
    "ex": "From the starting position, Nf3 lands on f3. White’s knight on g1 reaches f3 and the knight on b1 does not.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "FIDE algebraic notation",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "PGN specification",
      "https://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm"
     ]
    ],
    "conf": "Inference for reading order"
   },
   {
    "id": "M2",
    "name": "Expand short notation once",
    "how": "Convert a short move into piece, origin and destination when learning. In your head, say the longer form until the short form cues the whole change automatically.",
    "ex": "From the start, Nf3 means “white knight g1 to f3.” Keep it short again when the origin is obvious.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Lichess spoken and coordinate forms",
      "https://lichess.org/page/blind-mode-tutorial"
     ],
     [
      "r/chess on saying moves",
      "https://www.reddit.com/r/chess/comments/18ywlvt/"
     ],
     [
      "US Chess announcement practice",
      "https://new.uschess.org/news/just-rules-special-rules-q"
     ]
    ],
    "conf": "Reported"
   },
   {
    "id": "M3",
    "name": "Look for the extra file or rank",
    "how": "If two identical pieces could legally reach the destination, the extra character tells you which one to move. Read it before updating either piece.",
    "ex": "With white knights b1 and f3 both able to reach d2, Nbd2 moves the b-file knight. Nfd2 moves the f-file knight.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "FIDE Appendix C",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Fritz notation example",
      "https://help.chessbase.com/F17-eng.pdf#page=91"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "M4",
    "name": "Read the pawn’s source file on captures",
    "how": "In a pawn capture the first letter is the starting file. The rank of origin is one rank behind the destination from that pawn’s point of view.",
    "ex": "White exd5 came from e4. Black ...exd4 came from e5.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "PGN specification",
      "https://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm"
     ],
     [
      "FIDE notation",
      "https://handbook.fide.com/chapter/E012023"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "M5",
    "name": "Update the contents of each changed square",
    "how": "Replace the origin with empty and the destination with the mover. Say the capture out of the material list so it cannot reappear when you recall the position later.",
    "ex": "White Rxe5 from e1 against a black bishop. e1 becomes empty, e5 becomes a white rook, and the black bishop is removed.",
    "diff": "Easy",
    "speed": "Quick",
    "src": [
     [
      "Blindfold reconstruction distinguishes earlier-square errors",
      "https://v-lib-bura1.brunel.ac.uk/bitstream/2438/819/1/Gobet_Campitelli_Minds%20eye.pdf#page=24"
     ],
     [
      "FIDE capture rules",
      "https://handbook.fide.com/chapter/E012023"
     ]
    ],
    "conf": "Inference for the routine"
   },
   {
    "id": "M6",
    "name": "Recognize moves that change an extra square",
    "how": "Castling moves two pieces. En passant removes a pawn from a different square from the destination. Treat each as a named exception before updating your mental position.",
    "ex": "White O-O changes e1/h1 to vacant and places K on g1, R on f1. After Black’s d7–d5 double push, white exd6 en passant from e5 leaves d5 empty and puts a white pawn on d6.",
    "diff": "Medium",
    "speed": "Quick when recognized",
    "src": [
     [
      "FIDE castling and en passant",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "Chess.com en passant",
      "https://www.chess.com/terms/chess-pawn"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "M7",
    "name": "Read the piece after the equals sign",
    "how": "On promotion, remember what the pawn becomes and where. Put the new piece into your list immediately. Update checks from the new piece’s geometry.",
    "ex": "White c8=N moves a pawn from c7 to c8 and leaves a knight there. Its empty-board targets include a7, b6, d6 and e7.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "FIDE promotion rules",
      "https://handbook.fide.com/chapter/E012023"
     ],
     [
      "PGN promotion suffix",
      "https://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm"
     ]
    ],
    "conf": "Exact"
   },
   {
    "id": "M8",
    "name": "Check the two ends of a newly open line",
    "how": "When a move leaves a busy line, look along the line from the square that just emptied. Check the pieces at either end before starting the next calculation.",
    "ex": "Nd4–e2 in the bishop b2 versus rook f6 setup. d4 is empty and the bishop now attacks f6.",
    "diff": "Medium",
    "speed": "Quick",
    "src": [
     [
      "Rensch changes piece relationships, 7:12",
      "https://www.youtube.com/watch?v=c8_Rt_zW7Ys&t=432s"
     ],
     [
      "Lichess player on stale blockers",
      "https://lichess.org/forum/general-chess-discussion/how-do-you-visualise-chess-positions"
     ]
    ],
    "conf": "Inference from coaching and player accounts"
   },
   {
    "id": "M9",
    "name": "Hold onto the branch point",
    "how": "Before calculating a second possibility, return to the last position shared by both lines. Name the most likely piece to stay falsely moved, then apply the alternative.",
    "ex": "After 1.e4 e5 2.Nf3, compare ...Nc6 with ...Nf6. Reset first. The imagined knight on c6 returns to b8 before the g8 knight goes to f6.",
    "diff": "Medium",
    "speed": "Quick for shallow lines",
    "src": [
     [
      "Carlsen on one position at a time, 14:16",
      "https://www.youtube.com/watch?v=0ZO28NtkwwQ&t=856s"
     ],
     [
      "r/chess on restarting variations",
      "https://www.reddit.com/r/chess/comments/1li8rzs/people_who_can_play_blindfolded_chess_what_do_you/"
     ]
    ],
    "conf": "Inference"
   },
   {
    "id": "M10",
    "name": "Encode a move as an image for later recall",
    "how": "If a line of short notation won’t stick, pair the moves with distinctive words or images. Decode and play them back from the known start before treating the line as learned.",
    "ex": "Holden’s published example decodes “alpaca” as Be7. Three syllables mark a bishop. The first two relevant consonants give file 5 and rank 7 in his system.",
    "diff": "Hard",
    "speed": "Multi-step",
    "src": [
     [
      "Holden, 8:31–9:08",
      "https://www.youtube.com/watch?v=lUvgfqHhYGg&t=511s"
     ],
     [
      "Holden’s current system",
      "https://johnden.org/chessmemorypalace/chapter3"
     ]
    ],
    "conf": "Reported, transfer to live play untested"
   }
  ]
 }
];
  function confLabel(c) { c = c.toLowerCase(); return c.indexOf('exact') === 0 ? 'Always works' : c.indexOf('reported') === 0 ? 'Used by players' : 'Our suggestion'; }
  function trickHTML(t, top) {
    const src = t.src.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener">' + x[0] + '</a>'; }).join(' · ');
    return '<article class="trick' + (top ? ' toppick' : '') + '" id="' + t.id + '">' +
      '<div class="trick-meta"><span class="trick-id">' + t.id + '</span>' + (top ? '<span class="star">Top pick</span>' : '') + '</div>' +
      '<h3>' + t.name + '</h3>' + (BC.anims && BC.anims.A[t.id] ? '<div class="trick-anim" data-anim="' + t.id + '"></div>' : '') + '<p>' + t.how + '</p>' +
      '<p class="trick-ex"><b>Example</b> ' + t.ex + '</p>' +
      '<div class="trick-tags"><span>' + t.diff + ' to learn</span><span>' + t.speed + '</span><span>' + confLabel(t.conf) + '</span></div>' +
      '<div class="trick-src">Source: ' + src + '</div></article>';
  }
  window.BC = window.BC || {};
  BC.tricks = { SKILLS: SKILLS, trickHTML: trickHTML, confLabel: confLabel,
    topList: function () { const out = []; SKILLS.forEach(function (s) { s.top.forEach(function (id) { const t = s.tricks.find(function (x) { return x.id === id; }); if (t) out.push({ skill: s, t: t }); }); }); return out; } };
})();
