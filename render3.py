import sys,asyncio,subprocess,json
from playwright.async_api import async_playwright
page,out,segs=sys.argv[1],sys.argv[2],json.loads(sys.argv[3])
def seglen(s): return s[2]-s[1] if s[0]=="p" else s[2]
def mapt(tau):
    for s in segs:
        L=seglen(s)
        if tau<L or s is segs[-1]:
            if s[0]=="p": return s[1]+tau,None
            return s[1],{"p":tau,"dur":s[2],"ai":s[3],"ref":s[4]}
        tau-=L
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--allow-file-access-from-files"])
        pg=await b.new_page(viewport={"width":720,"height":1280})
        import os; await pg.goto("file://"+os.path.abspath(page))
        await pg.wait_for_function("window.READY===true",timeout=60000)
        T=sum(seglen(s) for s in segs); n=int(T*30)
        only=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
        ff=None if only else subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","19","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE)
        for i in ([int(x*30) for x in only] if only else range(n)):
            tau=i/30; t,h=mapt(tau)
            js=f"window.render({t},{tau},Object.assign({json.dumps(h)},{{ar:window.ARS[{h['ai']}][2],en:window.ARS[{h['ai']}][3]}}))" if h else f"window.render({t},{tau})"
            await pg.evaluate(js); img=await pg.screenshot(type="jpeg",quality=92)
            if ff: ff.stdin.write(img)
            else: open(f"{out}_{tau:05.1f}.jpg","wb").write(img)
        if ff: ff.stdin.close(); ff.wait()
        await b.close(); print("done",T)
asyncio.run(main())
