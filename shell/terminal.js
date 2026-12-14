(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const screen = $('#screen');
  const line = $('#line');
  const log = $('#log');
  const prompt = $('#prompt');
  const profile = window.profileData;
  const root = '/home/zhenxin';
  const pdf = 'work/zhenxin_ai_cv.pdf';
  const photo = 'assets/portrait.webp';
  const commands = [
    'help', 'bio', 'research', 'papers', 'cite', 'contact', 'cv', 'news', 'experience',
    'links', 'neofetch', 'visitors', 'ls', 'cd', 'pwd', 'tree', 'cat', 'grep', 'open', 'whoami',
    'history', 'echo', 'clear', 'home', 'lang', 'web', 'exit'
  ];
  const history = ['ls'];
  let cursor = history.length;
  let draft = '';
  let cwd = '';
  let locale = 'en';
  let files;

  const t = (en, zh) => locale === 'en' ? en : zh;
  const el = (tag, cls = '', ...children) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  };
  const span = (text, cls) => el('span', cls, text);
  const output = (...parts) => el('div', 'out', ...parts);
  const action = (label, command, cls = 'cmd') => {
    const button = el('button', cls, label);
    button.type = 'button';
    button.dataset.cmd = command;
    return button;
  };
  // Only site-owned data supplies destinations. Typed input is always plain text.
  const link = (label, href, cls = '') => {
    const a = el('a', cls, label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };
  const pathLabel = path => '~' + (path ? '/' + path : '');
  const shortName = path => path.split('/').pop();
  const fail = message => { throw new Error(message); };

  function setLanguage(value) {
    locale = value;
    document.documentElement.lang = t('en', 'zh-CN');
    $('#language').textContent = t('中文', 'EN');
    $('#language').lang = t('zh-CN', 'en');
    $('nav').setAttribute('aria-label', t('Commands', '快捷命令'));
    $('#home').title = t('Return to the welcome screen', '返回欢迎页');
    $('#classic').title = t('Switch to the academic homepage', '切换到学术主页');
    line.setAttribute('aria-label', t('Command', '输入命令'));
    $('.run').setAttribute('aria-label', t('Run command', '执行命令'));
    log.setAttribute('aria-label', t('Terminal output', '终端输出'));
    updateCounter();
    files = buildFiles();
  }
  function changeLanguage(value) {
    if (!['en', 'zh'].includes(value)) fail('lang en | lang zh');
    setLanguage(value);
    try { localStorage.setItem('language', document.documentElement.lang); } catch {}
  }

  // This small virtual filesystem covers only the public profile. No OS access.
  function buildFiles() {
    const {links, papers} = profile;
    const entries = new Map();
    const add = (path, type, text = '', extra = {}) => entries.set(path, {path, type, text, ...extra});
    add('', 'dir');
    add('about.md', 'text', profile.bio[locale]);
    add('research.md', 'text', profile.research[locale]);
    add('contact.md', 'text', links.email.slice(7) + '\n' + [links.scholar,links.github,links.orcid].join('\n'));
    add('papers', 'dir');
    add('cv.pdf', 'pdf', 'Zhenxin Ai · CV', {href:pdf});
    add('photo.jpg', 'photo', 'Zhenxin Ai', {href:photo});
    add('links', 'dir');
    for (const p of papers) {
      add('papers/' + p.id + '.md', 'paper', [
        p.title, p.authors, p.venue, p.summary[locale], p.paper, p.project, p.code, p.arxiv
      ].filter(Boolean).join('\n'), {paper:p});
      add('papers/' + p.id + '.bib', 'bib', p.bibtex, {paper:p});
    }
    for (const [name,url] of Object.entries(links)) {
      add('links/' + name, 'url', url, {href:url});
    }
    return entries;
  }

  function resolve(path) {
    if (path === root || path === '~') return '';
    if (path.startsWith(root + '/')) path = path.slice(root.length);
    const parts = path.startsWith('/') || path.startsWith('~/') ? [] : cwd.split('/').filter(Boolean);
    for (const part of path.replace(/^~\//,'').split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') parts.pop();
      else parts.push(part);
    }
    return parts.join('/');
  }

  function entry(path) {
    const file = files.get(resolve(path));
    if (!file) fail(path + t(' — no such file or directory. Try ls.', ' — 未找到该文件或目录。试试 ls。'));
    if (path.endsWith('/') && file.type !== 'dir') fail(path + t(' is not a directory', ' 不是目录'));
    return file;
  }

  function children(dir) {
    const prefix = dir ? dir + '/' : '';
    return [...files.values()].filter(f => f.path && f.path.startsWith(prefix) && !f.path.slice(prefix.length).includes('/'));
  }

  function fileNode(file) {
    const label = shortName(file.path);
    if (file.type === 'dir') return action(label + '/', 'cd ' + pathLabel(file.path), 'dir');
    if (file.href && file.type !== 'photo') return link(label, file.href, 'file-link');
    return action(label, 'cat ' + pathLabel(file.path), file.type === 'photo' ? 'file-link' : '');
  }

  function listing(path, long, piped) {
    const file = entry(path);
    const list = file.type === 'dir' ? children(file.path) : [file];
    const node = el('div', long || piped ? 'out' : 'out files');
    list.forEach((item, i) => {
      if (long) node.append(span((item.type === 'dir' ? 'dr-xr-xr-x' : '-r--r--r--') + '  zhenxin  ', 'muted'));
      node.append(fileNode(item));
      if ((long || piped) && i !== list.length - 1) node.append('\n');
    });
    return node;
  }

  function tree(path) {
    const file = entry(path);
    if (file.type !== 'dir') return output(fileNode(file));
    const node = el('div','out tree',span(pathLabel(file.path),'green'));
    function walk(dir, indent) {
      const items = children(dir);
      items.forEach((item, index) => {
        const last = index === items.length - 1;
        node.append(span('\n' + indent + (last ? '└── ' : '├── '), 'muted'), fileNode(item));
        if (item.type === 'dir') walk(item.path, indent + (last ? '    ' : '│   '));
      });
    }
    walk(file.path, '');
    return node;
  }

  function paperByName(name) {
    const id = shortName(name).toLowerCase().replace(/\.(md|bib)$/, '');
    return profile.papers.find(p => p.id === id) || fail(t('Try ', '试试 ') + 'papers pasa, papers niagara, papers litesalnet');
  }

  function citation(paper) {
    const pre = el('pre', 'bib', paper.bibtex);
    const copy = el('button', 'cmd', t('[copy BibTeX]', '[复制 BibTeX]'));
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copy.textContent = t('Copied', '已复制');
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(pre);
        copy.textContent = t('Selected · copy manually', '已选中，请手动复制');
      }
      setTimeout(() => copy.textContent = t('[copy BibTeX]', '[复制 BibTeX]'), 2200);
    });
    return output(pre, copy);
  }

  function paperDetails(p, detailed) {
    const title = el('div', 'paper-title', span('[' + p.venue + '] ', 'green'), link(p.title, p.paper));
    const actions = el('div', 'actions', link('paper', p.paper), link('project', p.project), link('code', p.code));
    if (p.arxiv) actions.append(link('arXiv', p.arxiv));
    actions.append(action('BibTeX', 'cite ' + p.id));
    if (!detailed) actions.append(action(t('summary', '概述'), 'papers ' + p.id));
    const node = output(title, el('div', 'muted', p.authors));
    if (detailed) node.append(p.summary[locale]);
    node.append(actions);
    return node;
  }

  function contact() {
    const l = profile.links;
    return output(link(l.email.slice(7), l.email), el('div', 'actions',
      link('Google Scholar',l.scholar),link('GitHub',l.github),link('ORCID',l.orcid)));
  }

  function news() {
    const list = output(el('b', 'green', t('News', '近期动态')));
    for (const entry of profile.news[locale]) {
      const [date, message] = entry.split('  ');
      const when = el('time', 'cyan', date);
      when.dateTime = date;
      const detail = span(message);
      const topic = message.match(/Watermarking arXiv Daily|PASA|Niagara|LiteSalNet/);
      if (topic) {
        const [before, after] = message.split(topic[0]);
        const target = topic[0] === 'Watermarking arXiv Daily'
          ? link(topic[0], profile.links.daily)
          : action(topic[0], 'papers ' + topic[0].toLowerCase());
        detail.replaceChildren(before, target, after);
      }
      list.append(el('div', 'news-row', when, detail));
    }
    return list;
  }

  const stats = profile.visitors;
  const counter = $('#visitor-count');
  const recentMap = $('#recent-map');
  const mapFrame = recentMap.querySelector('iframe');
  const number = value => value.toLocaleString('en-US');
  let pageviews = stats.pageviews;
  let fromWidget = false;

  function updateCounter() {
    const label = number(pageviews) + t(' total pageviews', ' 次累计浏览');
    const source = fromWidget ? 'MapMyVisitors' : t('as of ', '截至 ') + stats.date;
    counter.title = t('Visitor map', '访客地图') + ' · ' + label + ' · ' + source;
    counter.setAttribute('aria-label', counter.title);
    counter.hidden = false;
    document.documentElement.classList.toggle('has-widget', fromWidget);
    document.querySelectorAll('.pageviews').forEach(node => node.textContent = number(pageviews));
  }

  // Only accept a count from our isolated widget. A terminal command never
  // refreshes the counting script, even after clear or home.
  window.addEventListener('message', event => {
    if (event.source !== mapFrame.contentWindow || event.origin !== 'null') return;
    const value = event.data?.pageviews;
    if (!Number.isSafeInteger(value) || value < pageviews) return;
    fromWidget = true;
    pageviews = value;
    updateCounter();
  });

  function visitors(piped) {
    const names = typeof Intl.DisplayNames === 'function' &&
      new Intl.DisplayNames([locale], {type:'region'});
    const regions = stats.regions.map(([code, count, lon, lat]) => ({
      name: names ? names.of(code) : code, count, lon, lat
    }));
    const total = regions.reduce((sum, region) => sum + region.count, stats.unlocated);
    const heading = t('Visitor map', '访客地图');
    const views = t(' total pageviews', ' 次累计浏览');
    const summary = number(total) + t(' visits', ' 次访问') + ' · ' +
      regions.length + t(' countries and regions', ' 个国家和地区');
    const unlocated = t('Unknown location', '位置未知') + '  ' + number(stats.unlocated);
    const report = $('#recent-map a').href;
    if (piped) return output([
      number(pageviews) + views + (fromWidget ? '' : ' (' + stats.date + ')'),
      summary + ' (' + stats.date + ')',
      ...regions.map(r => r.name + '  ' + number(r.count)), unlocated, report
    ].join('\n'));

    const meta = el('div','visit-meta',
      el('b','green',heading),
      span('·','muted'),
      el('span','',el('strong','pageviews',number(pageviews)),views),
      span(t('as of ', '截至 ') + stats.date,'snapshot muted'));
    const map = el('div','visit-map');
    const land = el('img','');
    land.src = 'assets/world.svg';
    land.alt = '';
    land.width = 362;
    land.height = 148;
    map.append(land);
    const ranking = el('div','visit-ranking');
    const readout = el('div','visit-readout cyan');
    const show = index => {
      const region = regions[index];
      readout.textContent = region.name + ' · ' + number(region.count) + t(' visits',' 次访问');
      map.querySelector('.selected')?.classList.remove('selected');
      map.children[index+1].classList.add('selected');
      [...ranking.children].forEach((row,i) => row.classList.toggle('selected', i === index));
    };
    regions.forEach(({name, count, lon, lat}, i) => {
      const pin = el('button','visit-pin');
      pin.tabIndex = -1;
      pin.setAttribute('aria-label',name + ' · ' + count + t(' visits', ' 次访问'));
      // Match the equirectangular dot grid in assets/world.svg.
      pin.style.left = (180 + lon) / 362 * 100 + '%';
      pin.style.top = (89 - lat) / 148 * 100 + '%';
      pin.style.setProperty('--size', (3 + Math.log2(count) * .49) + 'px');
      map.append(pin);
      const targets = [pin];
      if (i < 5) {
        const bar = el('span','visit-bar');
        bar.style.setProperty('--share',count / regions[0].count * 100 + '%');
        const row = el('button','',span(name),bar,el('b','',number(count)));
        ranking.append(row);
        targets.push(row);
      }
      for (const target of targets) {
        for (const type of ['mouseenter','focus','click']) target.addEventListener(type, () => show(i));
      }
    });
    show(0);
    const recent = el('button','cmd recent',t('Recent map', '近期地图'));
    recent.addEventListener('click', () => recentMap.showModal());
    const info = el('div','visit-info',el('b','',t('Top regions by visits','访问次数前五')),ranking,
      el('div','muted',unlocated));
    const grid = el('div','visit-grid',el('div','',map,readout),info);
    const footer = el('div','visit-meta muted',span(summary + ' · ' + stats.date),
      link('MapMyVisitors ↗',report),recent);
    return el('div','out visits',meta,grid,footer);
  }

  function read(file, plain = false) {
    if (file.type === 'dir') fail(pathLabel(file.path) + t(' is a directory. Try ls.', ' 是目录，请用 ls。'));
    if (plain) return output(file.text);
    if (file.type === 'paper') return paperDetails(file.paper, true);
    if (file.type === 'bib') return citation(file.paper);
    if (file.type === 'url') return output(link(file.href,file.href));
    if (file.type === 'photo') {
      const img = el('img', 'photo');
      img.src = file.href;
      img.alt = 'Zhenxin Ai';
      img.width = 680;
      img.height = 850;
      return output(link(img, file.href));
    }
    if (file.type === 'pdf') {
      const save = link(t('download', '下载'), pdf);
      save.download = 'Zhenxin_Ai_CV.pdf';
      return output(link(t('Open CV (PDF)', '打开简历 (PDF)'), pdf), '  ', save);
    }
    if (file.path === 'contact.md') return contact();
    return output(file.text);
  }

  function help() {
    const rows = [
      ['bio', 'bio', 'Biography and education', '个人简介和教育经历'],
      ['research', 'research', 'Research interests', '研究方向'],
      ['papers [name]', 'papers', 'All papers or one paper, e.g. papers pasa', '论文列表或单篇论文，如 papers pasa'],
      ['cite <name>', 'cite pasa', 'Copy a BibTeX entry', '查看并复制 BibTeX'],
      ['news · experience', 'news', 'News or academic experience', '学术动态或个人经历'],
      ['contact · links · cv', 'contact', 'Contact, open resources or CV', '联系方式、开源资源或简历'],
      ['neofetch', 'neofetch', 'Show a profile summary', '显示个人信息摘要'],
      ['visitors', 'visitors', 'Visitor map, pageviews and visits by region', '访客地图、累计浏览量和各地区访问次数'],
      ['ls · tree · pwd', 'tree', 'List files, show a tree or print your path', '列出文件、目录树或当前位置'],
      ['cd <directory>', 'cd ~/papers', 'Change directory. Use cd ~ to return home.', '切换目录，使用 cd ~ 返回主目录'],
      ['cat <file>', 'cat ~/about.md', 'Read a file, e.g. cat ~/papers/pasa.md', '查看文件，例如 cat ~/papers/pasa.md'],
      ['grep <text> [file]', 'cat ~/about.md | grep HKUST', 'Filter lines. Supports -i, -n and pipes.', '筛选文本行，支持 -i、-n 和管道'],
      ['history · clear', 'history', 'Show past commands or clear the screen', '查看命令历史或清屏'],
      ['lang zh · lang en', t('lang zh','lang en'), 'Switch language', '切换语言'],
      ['home · web · exit', 'home', 'Restore the welcome screen or switch to the web view', '恢复欢迎页或切换到 Web 版']
    ];
    const node = output(el('div','gold',t('Commands', '可用命令')));
    for (const [label, example, en, zh] of rows) {
      const cell = el('span', '');
      label.split(' · ').forEach((word, i) => {
        if (i) cell.append(' · ');
        cell.append(action(word, label.includes(' · ') ? word : example));
      });
      node.append(el('div','help-row',cell,span(t(en,zh))));
    }
    node.append(el('div','muted',t('Tab completes commands and paths. ↑ ↓ recall history. Ctrl+L clears the screen.', 'Tab 补全命令和路径，↑ ↓ 查看历史，Ctrl+L 清屏。')));
    return node;
  }

  function neofetch() {
    const art = [
      '     ▄██▄    ██', '    ██  ██     ', '   ██    ██  ██',
      '  ██████████ ██', ' ██        ████', '██          ███'
    ].join('\n');
    const colors = el('div','palette');
    for (const color of ['red','amber','green','cyan','blue','ink']) {
      const swatch = span('███');
      swatch.style.color = 'var(--' + color + ')';
      colors.append(swatch);
    }
    const info = el('div','',el('b','green','zhenxin@hkust-gz'),'\n────────────────\n',
      span(t('Name     ','姓名  '),'cyan'),'Zhenxin Ai · 艾振欣\n',
      span(t('Role     ','身份  '),'cyan'),t('Research assistant · Incoming Ph.D. student','研究助理 · 准博士生'),'\n',
      span(t('Focus    ','方向  '),'cyan'),t('Trustworthy AI · LLM watermarking','可信人工智能 · 大模型水印'),'\n',
      span(t('Papers   ','论文  '),'cyan'),action(profile.papers.map(p => p.venue).join(' · '),'papers'),'\n',
      span(t('GitHub   ','账号  '),'cyan'),link('ai-kunkun', profile.links.github), colors);
    const logo = el('pre','',art);
    logo.setAttribute('aria-hidden','true');
    return el('div','out fetch', logo, info);
  }

  // Split just the supported syntax. There is no shell evaluation or code execution.
  function parse(text) {
    const stages = [[]];
    let word = '', quote = '', escaped = false, started = false;
    const flush = () => {
      if (started) stages[stages.length - 1].push(word);
      word = ''; started = false;
    };
    for (const c of text) {
      if (escaped) { word += c; escaped = false; }
      else if (c === '\\' && quote !== "'") { escaped = true; started = true; }
      else if (quote) { if (quote === c) quote = ''; else word += c; }
      else if (c === '"' || c === "'") { quote = c; started = true; }
      else if (/\s/.test(c)) flush();
      else if (c === '|') { flush(); stages.push([]); }
      else { word += c; started = true; }
    }
    flush();
    if (escaped || quote) fail(t('Incomplete escape or quote.', '引号或转义符未闭合。'));
    if (stages.some(args => !args.length)) fail(t('Incomplete pipeline.', '管道命令不完整。'));
    if (stages.some(([cmd], i) => i && cmd !== 'grep')) fail(t('Use grep after a pipe.', '管道后支持 grep。'));
    return stages;
  }

  function grep(args, input) {
    let flags = '';
    while (/^-[in]+$/.test(args[0])) flags += args.shift();
    const pattern = args.shift();
    if (!pattern || (!args.length && input === undefined)) fail('grep [-in] <text> <file>');
    const norm = s => flags.includes('i') ? s.toLowerCase() : s;
    const sources = args.length ? args.map(arg => read(entry(arg), true).textContent) : [input];
    const matches = [];
    sources.forEach((text, n) => text.split('\n').forEach((s, i) => {
      if (norm(s).includes(norm(pattern))) {
        const prefix = sources.length > 1 ? args[n] + ':' : '';
        matches.push(prefix + (flags.includes('n') ? i + 1 + ':' : '') + s);
      }
    }));
    return matches.join('\n');
  }

  function run(args, piped) {
    const cmd = args.shift().toLowerCase();
    const [arg] = args;
    const text = s => [output(s)];
    if (piped && ['cd','clear','web','exit','home','lang'].includes(cmd)) fail(t('That command has no text output.', '该命令没有文本输出。'));
    switch (cmd) {
      case 'help': return [help()];
      case 'whoami': return text('Zhenxin Ai (艾振欣) · HKUST(GZ)');
      case 'bio': case 'about': return text(profile.bio[locale]);
      case 'research': return text(profile.research[locale]);
      case 'news': return piped ? text(profile.news[locale].join('\n')) : [news()];
      case 'experience': return text(profile.experience[locale].join('\n'));
      case 'contact': return [read(files.get('contact.md'),piped)];
      case 'links': case 'resources':
        return [output(link('Watermarking arXiv Daily',profile.links.daily),'\n',link('watermarks-remover',profile.links.remover))];
      case 'cv': return [read(files.get('cv.pdf'))];
      case 'paper': case 'papers': {
        const list = arg ? [paperByName(arg)] : profile.papers;
        if (piped) return list.map(p => output(p.venue + '  ' + p.title + '  ' + p.authors));
        return list.map(p => paperDetails(p,!!arg));
      }
      case 'cite': case 'bibtex':
        if (!arg) return [output(...profile.papers.flatMap(p => [action('cite ' + p.id,'cite ' + p.id),'   ']))];
        return [read(files.get('papers/' + paperByName(arg).id + '.bib'),piped)];
      case 'neofetch': return [neofetch()];
      case 'visitors': return [visitors(piped)];
      case 'ls': case 'dir': {
        if (args.some(s => s.startsWith('-') && !/^-[al]+$/.test(s))) fail('ls [-al] [path]');
        const paths = args.filter(s => !s.startsWith('-'));
        const long = args.some(s => s.startsWith('-') && s.includes('l'));
        return (paths.length ? paths : ['.']).map(path => listing(path,long,piped));
      }
      case 'tree': return [tree(arg || '.')];
      case 'pwd': return text(root + (cwd ? '/' + cwd : ''));
      case 'cd': {
        const file = entry(arg || '~');
        if (args.length > 1 || file.type !== 'dir') fail('cd <directory>');
        cwd = file.path;
        return [];
      }
      case 'open': case 'cat': {
        if (!args.length) fail(cmd + ' <file>');
        return args.map(name => read(entry(name),piped));
      }
      case 'grep': return text(grep(args));
      case 'echo': return text(args.join(' '));
      case 'history': return text(history.map((s,i) => (i + 1) + '  ' + s).join('\n'));
      case 'lang': changeLanguage(arg); return text(t('Language set to English.', '已切换到中文。'));
      case 'clear': log.replaceChildren(); $('#welcome').hidden = true; return [];
      case 'home': reset(); return [];
      case 'web': case 'exit': location.assign($('#classic').href); return [];
      default: fail(cmd + t(' — command not found. Try help.', ' — 未找到命令，请输入 help。'));
    }
  }

  function echoPrompt(raw) {
    const prefix = el('span','prompt',el('strong','','zhenxin@hkust-gz'),':',span(pathLabel(cwd)),'$ ');
    return el('div','input-echo',prefix,raw);
  }

  function reset() {
    cwd = '';
    $('#welcome').hidden = false;
    log.replaceChildren(echoPrompt('ls'),listing('.',false,false));
    screen.scrollTop = 0;
  }

  function focusLine(scroll = true) {
    line.focus({preventScroll:true});
    if (scroll) screen.scrollTop = screen.scrollHeight;
  }

  function execute(raw) {
    const text = raw.trim();
    line.value = '';
    draft = '';
    if (text && text !== history[history.length - 1]) history.push(text);
    if (history.length > 100) history.shift();
    cursor = history.length;
    const group = el('div','record',echoPrompt(text));
    log.append(group);
    try {
      if (text) {
        const [first, ...filters] = parse(text);
        let results = run(first,filters.length > 0);
        if (filters.length) {
          let value = results.map(row => row.textContent).join('\n');
          for (const filter of filters) value = grep(filter.slice(1),value);
          results = [output(value)];
        }
        group.append(...results);
      }
    } catch (error) {
      group.append(output(span(error.message,'error')));
    }
    while (log.childElementCount > 100) log.firstElementChild.remove();
    $('#cwd').textContent = pathLabel(cwd);
    if (text.toLowerCase() === 'home') {
      if (matchMedia('(pointer:fine)').matches) focusLine(false);
      else line.blur();
      return;
    }
    if (matchMedia('(pointer:fine)').matches || document.activeElement === line) focusLine();
    screen.scrollTop = screen.scrollHeight;
    // Long results start at the command instead of jumping past the content.
    if (group.isConnected && group.getBoundingClientRect().top < screen.getBoundingClientRect().top) {
      screen.scrollTop += group.getBoundingClientRect().top - screen.getBoundingClientRect().top - 12;
    }
  }

  function fill(text) {
    line.value = text;
    line.setSelectionRange(text.length,text.length);
    line.scrollLeft = line.scrollWidth;
    screen.scrollTop = screen.scrollHeight;
  }

  function complete() {
    const prefix = line.value.slice(0,line.selectionStart);
    const tail = line.value.slice(line.selectionEnd);
    const segment = prefix.split('|').pop().trimStart();
    const words = segment.split(/\s+/);
    const fragment = words.pop();
    const first = words[0];
    let options;
    if (!first) options = prefix.includes('|') ? ['grep'] : commands;
    else if (['papers','paper','cite'].includes(first)) options = profile.papers.map(p => p.id);
    else if (first === 'lang') options = ['zh','en'];
    else {
      const base = fragment.slice(0,fragment.lastIndexOf('/') + 1);
      options = children(resolve(base)).filter(f => first !== 'cd' || f.type === 'dir')
        .map(f => base + shortName(f.path) + (f.type === 'dir' ? '/' : ''));
    }
    const matches = options.filter(s => s.startsWith(fragment));
    if (matches.length === 1) {
      const match = matches[0] + (tail || matches[0].endsWith('/') ? '' : ' ');
      const start = prefix.slice(0,prefix.length - fragment.length) + match;
      fill(start + tail);
      line.setSelectionRange(start.length,start.length);
    } else if (matches.length > 1) {
      let common = matches[0];
      while (!matches.every(s => s.startsWith(common))) common = common.slice(0,-1);
      if (common !== fragment) fill(prefix.slice(0,prefix.length-fragment.length) + common + tail);
      else {
        const last = log.lastElementChild;
        const value = matches.join('  ');
        if (!last?.classList.contains('choices') || last.textContent !== value) {
          log.append(el('div','choices muted',value));
        }
        screen.scrollTop = screen.scrollHeight;
      }
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-cmd]');
    if (button) {
      const cmd = button.dataset.cmd;
      return execute(cwd && button.closest('.try') ? cmd.replace('about.md','~/about.md') : cmd);
    }
    if (event.target.closest('a, button, input, label') || window.getSelection().toString()) return;
    if (screen.contains(event.target) && matchMedia('(pointer:fine)').matches) focusLine(false);
  });
  $('#language').addEventListener('click', () => {
    changeLanguage(t('zh','en'));
    if (matchMedia('(pointer:fine)').matches) focusLine(false);
  });
  prompt.addEventListener('submit', event => {
    event.preventDefault();
    execute(line.value);
  });
  line.addEventListener('keydown', event => {
    if (event.isComposing || event.metaKey || event.altKey) return;
    if (event.key === 'Tab' && !event.shiftKey && line.value.trim()) {
      event.preventDefault();
      complete();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (cursor === history.length) draft = line.value;
      cursor = Math.max(0,Math.min(history.length,cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      fill(history[cursor] ?? draft);
    } else if (event.ctrlKey && event.key === 'l') {
      event.preventDefault();
      const saved = line.value;
      execute('clear');
      fill(saved);
    } else if (event.key === 'Escape' || (event.ctrlKey && (event.key === 'u' || (event.key === 'c' && line.selectionStart === line.selectionEnd)))) {
      event.preventDefault();
      cursor = history.length;
      fill('');
    }
  });
  line.addEventListener('input', () => { screen.scrollTop = screen.scrollHeight; });
  window.visualViewport?.addEventListener('resize', () => {
    if (document.activeElement === line && matchMedia('(pointer:coarse)').matches) {
      line.scrollIntoView({block:'nearest'});
    }
  });

  try { locale = localStorage.getItem('language') === 'zh-CN' ? 'zh' : 'en'; } catch {}
  setLanguage(locale);
  // Use a real HTTP(S) document for the widget's protocol-relative URLs.
  // Local file previews keep the dated report without logging test visits.
  if (location.protocol === 'https:' || location.protocol === 'http:') mapFrame.src = 'shell/map.html';
  prompt.hidden = false;
  reset();
  if (matchMedia('(pointer:fine)').matches) focusLine(false);
})();
