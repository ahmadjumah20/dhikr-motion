#!/bin/bash
# Usage: ./mix_audio.sh VO.mp3 CUT_SECONDS RECITATION.mp3 OUT.m4a [RECITATION2.mp3]
# Splits the voiceover at CUT_SECONDS and inserts the recitation(s) there, each with 0.4s silence before/after.
VO=$1; CUT=$2; R1=$3; OUT=$4; R2=$5
N='aresample=44100,aformat=channel_layouts=stereo'
if [ -z "$R2" ]; then
ffmpeg -v error -y -i "$VO" -i "$R1" -filter_complex "[0]$N,loudnorm=I=-15:TP=-1.5,asplit=2[a][b];[a]atrim=end=$CUT,asetpts=PTS-STARTPTS[v1];[b]atrim=start=$CUT,asetpts=PTS-STARTPTS[v2];[1]$N,loudnorm=I=-16:TP=-1.5,adelay=400|400,apad=pad_dur=0.4[r];[v1][r][v2]concat=n=3:v=0:a=1[o]" -map "[o]" -c:a aac -b:a 192k "$OUT"
else
ffmpeg -v error -y -i "$VO" -i "$R1" -i "$R2" -filter_complex "[0]$N,loudnorm=I=-15:TP=-1.5,asplit=2[a][b];[a]atrim=end=$CUT,asetpts=PTS-STARTPTS[v1];[b]atrim=start=$CUT,asetpts=PTS-STARTPTS[v2];[1]$N,loudnorm=I=-16:TP=-1.5,adelay=400|400,apad=pad_dur=0.4[r1];[2]$N,loudnorm=I=-16:TP=-1.5,adelay=400|400,apad=pad_dur=0.4[r2];[v1][r1][r2][v2]concat=n=4:v=0:a=1[o]" -map "[o]" -c:a aac -b:a 192k "$OUT"
fi
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
