"""把多文件页面打包成单个 HTML（样式、脚本全部内联）"""
import re, sys, pathlib
root = pathlib.Path(__file__).parent
s = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'css/style.css').read_text(encoding='utf-8')
s = s.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '\n</style>')
s = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>', s)
assert 'src="js/' not in s
out = root / '质心与人船模型.html'
out.write_text(s, encoding='utf-8')
print(out, len(s))
