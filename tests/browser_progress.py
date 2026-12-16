"""Run with Python Playwright and an installed Chromium (playwright install chromium).
Run from the repository root: python tests/browser_progress.py
Use a fresh isolated local origin, never production progress.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, sys, time, json, os
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen([sys.executable,'-m','http.server','8768','--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
key='cyber-course-academy-2026-v2'
try:
    time.sleep(.5)
    with sync_playwright() as p:
        options={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
        b=p.chromium.launch(**options,args=['--no-sandbox'])
        c=b.new_context(viewport={'width':390,'height':844},service_workers='block')
        a=c.new_page(); z=c.new_page()
        errors=[]
        a.on('pageerror',lambda e:errors.append(str(e)))
        z.on('pageerror',lambda e:errors.append(str(e)))
        url='http://127.0.0.1:8768/'
        a.goto(url+'#/week/1/session/0'); z.goto(url+'#/settings')
        a.locator('#lessonNotes').fill('retain me from tab A')
        z.locator('#themeSelect').select_option('light')
        data=z.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
        assert data['notes']['1-0']=='retain me from tab A' and data['ui']['theme']=='light'
        print('PASS multi-tab note and theme')
        z.goto(url+'#/week/5/session/2')
        assert z.get_by_role('heading',name='Finish the previous lesson').is_visible()
        print('PASS locked deep-link')
        z.goto(url+'#/mobile/3'); z.wait_for_timeout(350)
        assert z.locator('#selectedCourseHeading').evaluate('(e)=>e.getBoundingClientRect().top')<400
        print('PASS selected course scroll')
        z.goto(url+'#/settings'); z.on('dialog',lambda d:d.accept())
        for v in ['old-A','old-B']:
            z.locator('#importFile').set_input_files({'name':v+'.json','mimeType':'application/json','buffer':json.dumps({'curriculumVersion':v,'state':{'completed':['99-0']}}).encode()})
            z.wait_for_timeout(250)
        data=z.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
        assert {'old-A','old-B'}.issubset({x['importedFrom'] for x in data['archivedProgress']})
        print('PASS repeated incompatible backups archived')
        z.locator('#importFile').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"state":{"completed":[],"quizHistory":{"1":{}}}}'})
        z.wait_for_timeout(250)
        assert z.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)==data
        print('PASS malformed import rejected')
        c2=b.new_context(service_workers='block'); q=c2.new_page(); q.goto(url)
        q.evaluate('(k)=>localStorage.setItem(k,"{broken")',key); q.reload()
        assert q.get_by_role('alert').is_visible()
        q.locator('#topThemeButton').click()
        assert q.evaluate('(k)=>localStorage.getItem(k)',key)=='{broken'
        assert q.evaluate('(k)=>Object.keys(localStorage).some(x=>x.startsWith(k+"-recovery-"))',key)
        print('PASS corrupt progress protected')
        assert not errors,errors
        b.close()
finally:
    server.terminate(); server.wait()
