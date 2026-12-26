"""Checks for material intended to leave the local production workspace."""
from hashlib import file_digest
import re
import unicodedata

def check_public(*fields):
    for field in fields:
        text=unicodedata.normalize('NFKC',str(field)).casefold()
        flat=re.sub(r'[^a-z0-9]', '', text)
        if any(token in flat for token in ('papermotion','gutsyang','aivideooutputs')):
            raise ValueError('Internal project, repository or account reference in public material')
        # Do not mistake the end of an HTTPS scheme for a Windows drive.
        if re.search(r'(github\.com|git@github|file:///|[a-z]:[\\/])', re.sub(r'\bhttps?://', ' ', text)):
            raise ValueError('Repository URL or local path in public material')


# Known superseded local cuts and cover. This is not OCR for arbitrary third-party files.
ARCHIVE = {
    '4ff85395fb0ce6c070aca7308c139f9da101c301256cefbf7b6d00edae436ada',
    '710b839d917319cd2d3b5d8fb67e60ba908a008af3e57c70a4cc0c01e5c20519',
    '8a5fbc58f45b783e772b27639d5bb60a00219ba7c511b03b5b494ad1dd8627a1',
    'a00341efde000d6e4c62803ec9c74cc4cda2e3cd50aeffaaa8808741f4c9cd42',
    '3ade9e0a7234a03c70530a8b5ca3f0bfba38bc6b240f0666817c25c28ee2c4ed',
    'ee423962f2dd3dac444e322a7a75ce30cfd962b486316efb63d7cd8242f58465',
    '586f084f55465f281a3de03c389803c1c31d94cf130e8509923926872d610531'
}

def check_media(path):
    check_public(path.name)
    with path.open('rb') as source:
        if file_digest(source,'sha256').hexdigest() in ARCHIVE:
            raise ValueError('This old cut or cover contains a project mark. Use the clean release.')
