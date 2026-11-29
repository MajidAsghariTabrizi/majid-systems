import re,sys
sys.stdout.reconfigure(encoding='utf-8')
t=open('public/insights/heroes/fa/14.svg',encoding='utf-8').read()
for key in ('دفتر ارزش','1.2x','2.2x'):
    i=t.find(key); seg=t[max(0,i-420):i+160]
    print('==',key,'==\n',re.sub(r'\s+',' ',seg))
u=open('public/insights/heroes/fa/19.svg',encoding='utf-8').read()
j=u.find('QUANTIVIQ · INSIGHTS'); print('== 19 ==\n', re.sub(r'\s+',' ',u[max(0,j-500):j+200]))
