"""Caption and assemble actual Playwright recordings. No app frames are fabricated."""
from pathlib import Path
import json
import re
import subprocess
import textwrap
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "output" / "video"
OUT = ROOT.parent / "Aryadeep Biswas" / "03_Product_Demo.mp4"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
manifest = json.loads((WORK / "clips.json").read_text())
files = {record["name"]: record["file"] for record in manifest["records"]}
font = Path("C:/Windows/Fonts/segoeui.ttf")
bold = Path("C:/Windows/Fonts/segoeuib.ttf")

def f(size, weight=False):
    return ImageFont.truetype(str(bold if weight else font), size)

def run(args):
    result = subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", *args], capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError(result.stderr[-5000:])

segments=[]
for index, clip in enumerate(manifest["clips"]):
    base = Image.new("RGB", (1280,1080), "#050706")
    draw = ImageDraw.Draw(base)
    draw.rounded_rectangle((760,88,1210,994), radius=42, fill="#101A10", outline="#2B382D", width=2)
    draw.text((66,76), "WAYCREW", font=f(48,True), fill="#F4F7F2")
    draw.text((69,145), "EVERY REP MOVES YOU FORWARD", font=f(18,True), fill="#B7FF00")
    draw.line((69,206,675,206), fill="#283A2B", width=2)
    draw.text((69,260), f"{index + 1:02d} / {len(manifest['clips']):02d}  THE PRODUCT IN USE", font=f(17,True), fill="#A4AEA5")
    lines=[]
    for paragraph in clip["caption"].split("\n"):
        lines.extend(textwrap.wrap(paragraph, width=30))
        lines.append("")
    y=323
    for line in lines:
        draw.text((69,y),line,font=f(30,True),fill="#F4F7F2")
        y+=43 if line else 17
    draw.rounded_rectangle((69,822,625,869),radius=12,fill="#151F16",outline="#31402D")
    draw.text((87,834),"ACTUAL APP  /  LOCAL SERVER  /  NO AUDIO",font=f(16,True),fill="#B7FF00")
    draw.text((69,910),"Separate guests. Persistent shared progress.",font=f(20),fill="#A4AEA5")
    draw.text((69,943),"No accelerated timer or live-model claim.",font=f(20),fill="#A4AEA5")
    draw.line((69,1010,675,1010),fill="#283A2B",width=4)
    draw.line((69,1010,69+606*(index+1)/len(manifest["clips"]),1010),fill="#B7FF00",width=4)
    background=WORK/f"caption-{index:02d}.png";base.save(background)
    segment=WORK/f"edited-{index:02d}.mp4"
    # Retain real interaction speed. Long off-camera waits are excluded only as an explicit editorial cut.
    start=clip["start"];duration=clip["end"]-start
    if clip["name"] == "cheer" and duration > 15:
        start=clip["end"]-7;duration=7
    run(["-ss",str(start),"-t",str(duration),"-i",files[clip["record"]],"-loop","1","-i",str(background),"-filter_complex","[1:v][0:v]overlay=790:118:shortest=1,format=yuv420p","-t",str(duration),"-r","30","-c:v","libx264","-preset","fast","-crf","18","-an",str(segment)])
    run(["-ss",str(max(0,duration/2)),"-i",str(segment),"-frames:v","1",str(WORK/f"preview-{index:02d}.png")])
    segments.append(segment)
    print(f"Encoded {clip['name']}: {duration:.1f}s", flush=True)

concat=WORK/"concat.txt";concat.write_text("\n".join("file '"+str(p).replace("\\","/")+"'" for p in segments))
run(["-f","concat","-safe","0","-i",str(concat),"-c","copy","-movflags","+faststart",str(OUT)])
probe=subprocess.run([FFMPEG,"-hide_banner","-i",str(OUT)],capture_output=True,text=True)
match=re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)",probe.stderr)
if not match: raise RuntimeError("Could not verify duration")
hours,minutes,seconds=map(float,match.groups());duration=hours*3600+minutes*60+seconds
if duration>=180: raise RuntimeError(f"Demo exceeds 3 minutes: {duration}")
run(["-i",str(OUT),"-f","null","-"])
(WORK/"verification.json").write_text(json.dumps({"output":str(OUT),"durationSeconds":duration,"sizeBytes":OUT.stat().st_size,"dimensions":"1280x1080","video":"H.264","audio":"none","decode":"passed","captions":"editorial overlays beside unaltered actual app capture","privateInviteTokens":"not recorded in these contexts"},indent=2))
print(f"Verified MP4: {duration:.2f}s, {OUT.stat().st_size} bytes; full decode passed.")
