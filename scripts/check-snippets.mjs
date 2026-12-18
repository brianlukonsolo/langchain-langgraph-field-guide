import {spawnSync} from 'node:child_process';
import {lessons} from '../src/course.js';
const snippets=lessons.filter(l=>!['setup','deployment','capstone'].includes(l.slug));
const result=spawnSync(process.env.COURSE_PYTHON||'python',['-c',`
import json,sys
snippets=json.load(sys.stdin)
failed=[]
for lesson in snippets:
    try: compile(lesson['code'], lesson['slug'] + '.py', 'exec')
    except SyntaxError as error: failed.append(str(error))
if failed:
    print('\\n'.join(failed)); sys.exit(1)
print(f"{len(snippets)} Python lesson examples compile successfully.")
`],{input:JSON.stringify(snippets),encoding:'utf8'});
process.stdout.write(result.stdout||'');process.stderr.write(result.stderr||'');
if(result.error)console.error(result.error.message);
process.exitCode=result.status??1;
