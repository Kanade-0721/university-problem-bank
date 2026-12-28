import {readFileSync, writeFileSync} from 'node:fs';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import {courses} from './courses.mjs';
import {writeReferences} from './references.mjs';

const read = name => readFileSync(name, 'utf8');
const parts = ['state','format','filters','questions','render','practice','events'];
const code = parts.map(name => read('src/' + name + '.js')).join('\n');
const template = read('src/index.html');
const css = await postcss([tailwindcss({
  content: [{raw:template,extension:'html'}, {raw:code,extension:'js'}]
})]).process('@tailwind base;\n@tailwind components;\n@tailwind utilities;', {from:undefined});

// The HTML remains usable over file://, including all math fonts.
const dist = 'node_modules/katex/dist/';
const fonts = read(dist+'katex.min.css').replace(/url\((fonts\/[^)]+\.woff2)\)[^}]+/g, (_,file) =>
  'url(data:font/woff2;base64,'+readFileSync(dist+file).toString('base64')+') format("woff2")');
const licenses = ['katex','lucide','tailwindcss'].map(pkg => pkg+'\n'+read('node_modules/'+pkg+'/LICENSE')).join('\n');
const scripts = [dist+'katex.min.js',dist+'contrib/auto-render.min.js','node_modules/lucide/dist/umd/lucide.min.js'];
const script = js => '<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>';
const assets = ['<!--\n'+licenses+'\n-->', '<style>'+css.css+fonts+read('src/styles.css')+'</style>',
  ...scripts.map(file => script(read(file).replace(/\/\/# sourceMappingURL=.*$/gm,'')))].join('\n');
const data = courses();
const inlineData = JSON.stringify(data).replaceAll('<','\\u003c');
const html = template.replace('<!-- ASSETS -->',()=>assets)
  .replace('<!-- COURSES -->',()=>script('const DEFAULT_COURSES = '+inlineData+';'))
  .replace('<!-- APP -->',()=>script(code));
new Function(code);
writeFileSync('university_problem_bank.html',html);
writeReferences(data[0]);
console.log(data.map(c => c.name+' '+c.questions.length+' 题').join(' / '));
