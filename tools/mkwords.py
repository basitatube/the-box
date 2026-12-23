# film words from the measured voice: gl/words.js
import json
from lines60 import P
o=json.load(open('words60.json'))
open('../gl/words.js','w').write('// [phrase][word] -> second it is heard; made by mkwords.py\nexport const W='+json.dumps(o['w'])+';\nexport const E='+json.dumps(o['e'])+';\n')
