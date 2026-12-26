"""Reject large blobs and local artifacts, including force-added ignored files."""
from pathlib import PurePosixPath
import subprocess as sp
import sys

LIMIT = 1024 * 1024
def git(*args, data=None):
    return sp.check_output(['git', *args], input=data)

def problems():
    files = [s for s in git('ls-files','-z').split(b'\0') if s]
    ignored = set(git('ls-files','-ci','--exclude-standard','-z').split(b'\0'))
    sizes = git('cat-file','--batch-check=%(objectsize)',data=b''.join(b':'+s+b'\n' for s in files)).splitlines()
    if len(sizes) != len(files):
        raise RuntimeError('Unexpected index path or unresolved merge')
    for raw, size in zip(files,sizes):
        path = raw.decode('utf8')
        if raw in ignored or int(size)>LIMIT or PurePosixPath(path).name in ('id_rsa','credentials.json'):
            yield path

if __name__=='__main__':
    bad=list(problems())
    if bad:
        sys.exit(f'Blocked local artifacts or files over 1 MiB: {bad}')
    print('Git index clean of ignored files and oversized blobs')
