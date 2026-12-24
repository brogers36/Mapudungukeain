Weychan art (img/kewun/, weychan_data.js) comes from the three RPG repos checked out beside this one
(kewun-ni-newen, Kuyfi-Mapu, Petu-Mongelein):
- export_foes.py: every ordinary wekufü (no bosses, minibosses or people), cropped, at the game's own pixel scale
  (Kuyfi's 2x art halved). Kuyfi's copies of Game 1 creatures are skipped. Run from the folder that holds the repos.
- Backdrops: the painted battle backdrops (Kewün PAINTBG, Kuyfi KYBG, Petu PAINTBG) saved as webp, each with the band
  of the picture where feet stand (g0, g1 as shares of the 224-px height), set by eye from the pictures.
- Hovering: the games' fly flag, plus four drawn as orbs, wisps or clouds (anchümalleñ, ngoyman püllü, rüngküyawlu,
  tromü wekufü).
- export_bgs.py: the 21 backdrops added in Dec 2026 (Kewün's deep sea, three more caves and the city; Kuyfi's lof and
  kelf at morning and evening, metro, future city, today's coast, Ngoyman ruin; Petu's salmon farm).
- petu_foes.py: the five Petu wekufü from that game's upgraded Gemini sheets (art/foes), at 3x their drawn size.
- wrap_audio.py: each game's own audio.js wrapped as KAU (Kewün), KAU_kuy and KAU_petu for the battle music.
- Levels: every win is a level; every tenth is a füta wekufü, one ordinary wekufü of the backdrop's game drawn large
  with 10 newen, to that game's boss music (Kewün's by region, Kuyfi's kyBoss, Petu's boss).
- export_nam_foes.js: Ñampulkafe's 30 ordinary wekufü (img/kewun/foes/nam-*.png). Ñampulkafe fights in Kewün's places, so
  11 Kewün backdrops carry also:["nam"] in WY_BGS; its music is nampulkafe_audio.js (nmBattle, nmMini for the füta wekufü).
