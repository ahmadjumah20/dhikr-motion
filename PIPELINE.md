# dhikr.motion — video pipeline

Every run makes ONE 3D "Quran x science" vertical video (720x1280, 30fps, ~60–75s) for **@dhikr.motion**,
uploads it to Buffer as a **DRAFT** (never publish directly), then calls Ahmad.

Ahmad's preferences: casual tone in messages to him, accuracy double-checked, no generic cheerful emojis.

## Fixed IDs / settings
- Buffer organization: `6b1e2bbf405bbbf0d2263931` ("My organization", timezone America/New_York)
- Buffer channels: run `list_channels` every time. TikTok @dhikr.motion = `6b1e2c2fce80d47a499738f0`. Post to every connected TikTok/Instagram channel for dhikr.motion (Instagram needs `metadata.instagram = {type:"reel", shouldShareToFeed:true}`).
- ElevenLabs: flow `la6KwUnoiJrEcijep5P7`, voice **Valerius** `n2I64xSonfKNx53MHhcF`, model `eleven_v4`, `generations_count: 1`.
- Recitations: Mishary Alafasy, `https://everyayah.com/data/Alafasy_128kbps/SSSAAA.mp3` (SSS = surah, AAA = ayah, zero-padded).
- Translation: Saheeh International (verify wording on legacy.quran.com/S/A before using).
- Done-call: Bland `send_call` to `+12027696968`, voice `47a153e0-4690-49a3-923b-b7a39dde8783`, max_duration 1, short casual task.
- Post time: **8:00 PM America/New_York** on the run day.

## 0. Guard
- `list_posts` for the org with `dueAt` = today 00:00→23:59 ET. If a dhikr.motion post (draft or scheduled) already exists for today, STOP (no video, no call).
- Pick the first topic with status `todo` in `topics.md`.

## 1. Research + fact-check
- Search the science claims (2–4 searches). Use only claims you can source. Keep dates/names exact.
- Verify the verse Arabic + Saheeh translation.
- Framing rules: never say the verse "proves" science. Lead-in = "Over 1,400 years ago, the Quran said this:". End with "And Allah knows best." If scholars disagree on a reading, phrase it carefully (see universe.html "the word" beat).

## 2. Script (narrator) ~140–160 words
Structure: HOOK (first 2s: personal "you/your" or mysterious, shocking fact up front) → 3–5 science beats with names/dates → "Over 1,400 years ago, the Quran said this…:" → (NO verse reading by narrator — recitation plays here) → 1–2 reflection lines → "And Allah knows best."

## 3. Voiceover
`creative_generate_speech` (settings above). Wait ~25s, then ONE `creative_get_flow_run_status` call → word timings + `media[0].url`. Download with curl into `out/`.
Find CUT = midpoint between the lead-in's last word end and the next word start.

## 4. Recitation
curl the ayah mp3(s) into `out/`. If the ayah is very long (>20s), use a shorter, still-meaningful ayah.

## 5. Scene
`npm i` (once per run). Copy `universe.html` (best template) to `<slug>.html` and rewrite:
- 6–9 3D shots with `camKeys`, `tags`, `caps` (from word timings), `labels`, `fades` at shot changes (never a fade at CUT).
- "1,400 years ago" beat uses the gold `mihrab` + `gold` particles (NO stars/rub el hizb).
- `ars` = one entry per recited ayah `[ -9,-8, arabic, '"english with <em>key word</em>"', 260]` (only used in hold).
- Hold overlay shows Arabic + English subtitle + `SURAH · S:A` + credit "Recitation: Mishary Alafasy · Translation: Saheeh International". Narrator never reads the verse.
- Outro (last ~3.7s): `outroHTML(t, start, 'Next topic title', 'Surah X S:A', HANDLE)` teasing the NEXT todo topic. HANDLE = '@dhikr.motion'.
- Segments JSON for render3.py: `[["p",0,CUT],["h",T_SCENE,REC_DUR+0.8,0,"SURAH · S:A"],["p",CUT,T_END]]` (add a second "h" entry per extra ayah). T_SCENE = a script time whose scene suits the verse.

## 6. Check stills (required)
`python3 render3.py <slug>.html out/s "<SEGS>" t1,t2,...` at every shot + hold + outro. Look at them: captions readable, nothing cut off, 3D subject framed for 9:16. Fix and recheck.
**Z-fighting scan (Ahmad requires it):** no two surfaces coplanar/overlapping (offset decals/planes ≥0.01).

## 7. Render + audio
`python3 render3.py <slug>.html out/video.mp4 "<SEGS>"` (~5–8 min)
`./mix_audio.sh out/vo.mp3 CUT out/rec1.mp3 out/mix.m4a [out/rec2.mp3]`
`ffmpeg -y -i out/video.mp4 -i out/mix.m4a -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -shortest -movflags +faststart out/<slug>.mp4`
Spot-check 3 frames of the final file.

## 8. Buffer draft
`upload_asset` with `file:{name,size}` → curl PUT the file to the returned URL → wait until `list_assets` says ready.
`create_post`: channelId, `schedulingType:"automatic"`, `mode:"customScheduled"`, `dueAt` today 20:00 ET (with offset), **`saveToDraft: true`**, assets `[{video:{id}}]`, `metadata.tiktok.isAiGenerated: true`.
Caption style (short + nice, Ahmad rejected long ones): one emotional line + the key Arabic phrase + (S:A) + 5–6 hashtags. Examples:
- "8 billion people. Not one fingerprint the same.\nHe knows you down to your fingertips 🤍\n\nبَلَىٰ قَادِرِينَ عَلَىٰ أَن نُّسَوِّيَ بَنَانَهُ\n\n#quran #islam #fingerprint #quranandscience #dhikr"
- "A universe still being built. Still growing 🤍\n\nوَإِنَّا لَمُوسِعُونَ (51:47)\n\n#quran #islam #universe #space #quranandscience #dhikr"

## 9. Wrap up
- Commit `<slug>.html` and update `topics.md` (status `drafted YYYY-MM-DD`), push.
- Bland call: "Yo Ahmad, it's Claude. Today's dhikr.motion video is ready as a draft in Buffer, approve it to post at 8." 
- If anything failed: still call and say what failed. Never publish without the draft step.

## 10. Weekly performance check (Fridays only)
`list_posts` with `includeMetrics: true` for the last 14 days on the dhikr.motion channels. Note which topics/hooks got the most views/likes and reorder the `todo` rows in topics.md so similar topics come first. Mention the top video in the Friday call.

## Learnings
- 2026-12-13: fingerprints (68s) got 685 views, 8.6% engagement, but avg watch time only ~12s. Retention drops early: keep videos ~45–60s, put the most striking visual + hook in the first 3s, and cut slow beats.
- 2026-12-18 weekly check: sleep/soul (91s) 840 views, 14.5% engagement, 117 likes, 13.5s avg watch; fingerprints 808 views, 9.7%, 76 likes, 13.0s. Personal "this is about you/your body" topics win, so those todos moved up. (Universe metrics not synced in Buffer; bee and deep-sea were still unapproved drafts.)
