import re,sys
nums="one two three four five six seven eight nine".split()
tens="twenty thirty forty fifty sixty seventy eighty ninety".split()
for p in sys.argv[1:]:
    for i,line in enumerate(open(p),1):
        probs=[]
        for ch,name in [(':','colon'),(';','semicolon'),('(','paren'),(')','paren'),('[','bracket'),('—','em dash'),('–','en dash'),('%','percent'),('°','degree'),('/','slash'),('&','amp'),('"','dquote')]:
            if ch in line: probs.append(name)
        if re.search(r'\d',line): probs.append('digit:'+','.join(re.findall(r'\S*\d\S*',line)))
        if re.search(r'\b[A-Za-z]\.[A-Za-z]\.?',line): probs.append('abbrev-period:'+','.join(re.findall(r'\b[A-Za-z]\.[A-Za-z]\.?\S*',line)))
        for m in re.finditer(r'(\S*)-(\S*)',line):
            a,b=m.group(1).lower().strip('.,'),m.group(2).lower().strip('.,')
            if not (a in tens and b in nums):
                probs.append('hyphen:'+m.group(0))
        if re.search(r'\s-\s|--',line): probs.append('spaced dash')
        if probs: print(f"{p}:{i}: {probs}")
