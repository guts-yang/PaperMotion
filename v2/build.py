from pathlib import Path
import subprocess as sp,sys,concurrent.futures,os
from imageio_ffmpeg import get_ffmpeg_exe
F=get_ffmpeg_exe()
C=Path('cache/v2')
def run(i):
    sp.run(['node','v2/film.mjs','render',str(i),F],check=True)
if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        list(pool.map(run,sys.argv[1:]))
