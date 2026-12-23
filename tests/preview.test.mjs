import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { spots, services } from '../src/content.js';
import { credits, films, stories } from '../src/client/selection.js';

const files = 'dist/client';
const read = path => readFileSync(path, 'utf8');
const asset = path => assert.ok(existsSync(files + '/' + path), 'Missing ' + path);

// Keep preview settings isolated and render in memory without starting a server.
function renderHomepage(search = '', dataset = {}, review) {
  const { outputFiles } = buildSync({
    entryPoints: ['src/App.jsx'], jsx: 'automatic', platform: 'node',
    bundle: true, external: ['react'], write: false,
  });
  const module = { exports: {} };
  runInNewContext(outputFiles[0].text, {
    module, require: createRequire(import.meta.url), URLSearchParams, __CLIENT_REVIEW__: review,
    location: new URL('http://localhost/' + search), matchMedia: () => ({ matches: false }),
    document: { documentElement: { dataset }, querySelector: () => ({}) },
  });
  return renderToStaticMarkup(createElement(module.exports.App));
}

function checkNavigation(html, destinations) {
  const sections = [...html.matchAll(/<section\b[^>]* id="([^"]+)"[^>]*>(.*?)<\/section>/gs)];
  assert.deepEqual(sections.map(s => s[1]), ['home', ...destinations]);
  const names = { intro: 'about', work: 'work', services: 'services', stories: 'case studies', contact: 'contact' };
  const menus = sections[0][2].match(/<nav\b.*?<\/nav>/gs);
  assert.equal(menus?.length, 2);
  for (const menu of menus) {
    const links = [...menu.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)];
    assert.deepEqual(links.map(m => m[1]), destinations.map(id => '#' + id));
    const labels = links.map(m => m[2].replace(/<[^>]+>/g, '').trim().toLowerCase());
    assert.deepEqual(labels, destinations.map(id => names[id]));
  }
  return sections;
}

test('desktop and mobile navigation link to every section in homepage order', () => {
  const html = renderHomepage();
  const sections = checkNavigation(html, ['intro', 'work', 'services', 'stories', 'contact']);
  const [hero, intro, , scope, , contact] = sections.map(s => s[2]);
  const videos = hero.match(/<video\b[^>]*>/g);
  assert.equal(videos?.length, 1);
  for (const attr of ['muted', 'loop', 'autoPlay', 'playsInline']) assert.ok(videos[0].includes(attr));
  assert.match(hero, /\/stills\/coast\.webp/);
  assert.match(hero, /src="\/identity\/parallax\.svg"/);
  assert.match(hero, /<h1>You bring the brief\. <span>We’ll make the spot\.<\/span><\/h1>/);
  assert.doesNotMatch(hero, /commercials|promos/i);
  assert.match(hero, /<a\b[^>]*href="#intro"[^>]*>\s*<span\b[^>]*data-cue="mouse"/);
  assert.doesNotMatch(hero, /<p\b|<br\b|<canvas\b|\bcontrols=|portrait\.webp/);
  assert.match(intro, /<p>We produce commercials and promos for brands, agencies and networks\. [^<]+double take[^<]+stunt[^<]+\.<\/p>/);
  assert.match(intro, /href="#bid">Request a bid/);
  assert.equal(scope.match(/<svg\b/g)?.length, services.length);
  const titles = [...scope.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/g)].map(m => m[1].replaceAll('&amp;', '&'));
  assert.deepEqual(titles, services.map(s => s.name));
  assert.match(contact, /<h2\b[^>]*>Get in touch<\/h2>/i);
  assert.match(contact, /src="\/stills\/company\.webp"/);
  assert.ok(contact.indexOf('/stills/company.webp') < contact.indexOf('<form'));
  assert.match(contact, /© \d{4} Creative Productions/);
  assert.match(contact, /href="mailto:info@creativeproductions\.com"/);
  assert.match(contact, /<form\b.*?type="submit">Send us a message<\/button>.*?<\/form>/s);
  assert.doesNotMatch(html, /<\/main>\s*<footer|instagram|facebook/i);
});

test('all homepage versions present Creative Productions as a production company', () => {
  const selection = { films, stories, credits };
  const pages = [
    renderHomepage(), renderHomepage('?view=edit'), renderHomepage('?view=production'),
    renderHomepage('', {}, selection), renderHomepage('?work=on', {}, selection),
  ];
  for (const page of pages) {
    assert.match(page, /brands, agencies and networks/);
    assert.doesNotMatch(page, /line[- ]produc|your director|production support|payroll/i);
  }
  assert.match(read('index.html'), /name="description" content="Creative Productions is a film production company/);
});

test('optional no-grid mode and previously shared notes-off links stay navigable', () => {
  const noGrid = renderHomepage('?work=off');
  checkNavigation(noGrid, ['intro', 'services', 'stories', 'contact']);
  assert.doesNotMatch(noGrid, /href="#work"|href="#film\//);
  const noNotes = renderHomepage('?notes=off#film/afterglow');
  const dialog = noNotes.match(/<dialog\b[^>]*aria-labelledby="film-name"[^>]*>(.*?)<\/dialog>/s)?.[1];
  assert.ok(dialog);
  assert.match(dialog, /Afterglow/);
  assert.match(dialog, /Close project/);
  assert.doesNotMatch(dialog, /Tabletop production|<h3>/);
});

test('the client review shows every featured mark once in place of the gallery', () => {
  const selection = { films, stories, credits };
  const page = renderHomepage('', {}, selection);
  assert.equal(page, renderHomepage('?work=off', {}, selection));
  assert.doesNotMatch(page, /id="work"|href="#work"|href="#film\//);
  const band = page.match(/<section id="clients".*?<\/section>/s)?.[0];
  assert.ok(band && page.indexOf('id="intro"') < page.indexOf(band) && page.indexOf(band) < page.indexOf('id="services"'));
  const logos = [...band.matchAll(/src="\.\/marks\/([\w-]+)\.png"/g)].map(match => match[1]);
  assert.deepEqual(logos.sort(), [...new Set(films.flatMap(film => film.marks))].sort());
  assert.equal(logos.length, 11);
});

test('the alternate review preserves grid navigation, portable layout and old film links', () => {
  const selection = { films, stories, credits };
  const grid = renderHomepage('?work=on', {}, selection);
  assert.equal(grid, renderHomepage('', { work: 'on' }, selection));
  checkNavigation(grid, ['intro', 'work', 'services', 'stories', 'contact']);
  assert.doesNotMatch(grid, /id="clients"/);
  assert.equal(grid.match(/href="#film\//g)?.length, 10);
  const link = renderHomepage('#film/smart-play', {}, selection);
  assert.match(link, /id="film-name">Smart Play</);
});

test('both client layouts link the bid button to the bid heading and omit the preview notes', () => {
  for (const query of ['', '?work=on']) {
    const page = renderHomepage(query, {}, { films, stories, credits });
    assert.match(page, /<a class="button bid-button" href="#bid">Request a bid<\/a>/);
    assert.match(page, /id="bid"[^>]*><h2 id="contact-title">Request a bid<\/h2>/);
    assert.equal(page.match(/© \d{4} Creative Productions/g)?.length, 1);
    assert.match(page, /<\/form>.*<small>© \d{4} Creative Productions<\/small><\/section>/s);
    assert.doesNotMatch(page, /preview-note|Featured films reflect|This preview creates a draft|No email will be sent/);
    assert.match(page, /type="submit">Send us a message<\/button>/);
  }
});

test('Option B moves case studies before services and links the intro to the contact form', () => {
  const html = renderHomepage('?view=edit');
  const sections = checkNavigation(html, ['intro', 'work', 'stories', 'services', 'contact']);
  const [hero, intro, , stories, scope, contact] = sections.map(s => s[2]);
  assert.match(hero, /<video\b[^>]*autoPlay[^>]*muted[^>]*loop[^>]*playsInline/);
  assert.doesNotMatch(hero, /\bcontrols=|motion-toggle|Pause reel/);
  assert.match(hero, /<a\b[^>]*href="#intro"[^>]*>\s*<span\b[^>]*data-cue="mouse"/);
  assert.match(intro, /<button\b[^>]*aria-pressed="false"[^>]*>Pause reel<\/button>/);
  assert.match(intro, /href="#contact">Request a bid<\/a>/);
  assert.equal(stories.match(/<article\b/g)?.length, 2);
  assert.doesNotMatch(stories, /<button\b/);
  assert.equal(scope.match(/class="scope-row"/g)?.length, services.length);
  assert.match(contact, /href="mailto:info@creativeproductions\.com"/);
  assert.match(contact, /<form\b.*?type="submit">Send us a message<\/button>.*?<\/form>/s);
});

test('Option B starts with six featured films and offers a complete index', () => {
  const html = renderHomepage('?view=edit');
  assert.match(html, /aria-controls="lineup"[^>]*>All 12 projects/);
  assert.match(html, /id="lineup" class="lineup film-grid"/);
  const links = [...html.matchAll(/href="(#film\/[^"]+)"/g)].map(m => m[1]);
  assert.equal(links.length, 6);
  assert.equal(new Set(links).size, 6);
  assert.doesNotMatch(html, /aria-labelledby="film-name"/);
  const featured = renderHomepage('?view=edit' + links[0]);
  assert.equal(featured.match(/href="#film\//g)?.length, 6);
  assert.match(featured, /<dialog\b[^>]*aria-labelledby="film-name"/);
});

function checkProjectDialog(html, detailed = false) {
  const dialog = html.match(/<dialog\b[^>]*aria-labelledby="film-name"[^>]*>(.*?)<\/dialog>/s)?.[1];
  assert.ok(dialog);
  assert.match(dialog, /src="\/stills\/bike\.webp"/);
  assert.match(dialog, /<h2 id="film-name">The Descent<\/h2>/);
  if (detailed) {
    assert.match(dialog, /<h3>Location production<\/h3><p>[^<]+<\/p>/);
    assert.match(dialog, /Copy link<\/button>/);
  } else {
    assert.doesNotMatch(dialog, /Copy link|Location production|<h3|film-actions|film-credit/);
    assert.match(dialog, /Previous project.*id="film-client">Subaru<\/p>.*id="film-name">The Descent<\/h2>.*Next project/s);
    assert.equal(dialog.match(/<button/g)?.length, 3);
  }
  for (const action of ['Close', 'Previous', 'Next']) assert.ok(dialog.includes('aria-label="' + action + ' project"'));
}

test('a direct link on the homepage opens a project with just a caption and navigation', () => {
  const html = renderHomepage('#film/the-descent');
  assert.equal(html.match(/href="#film\//g)?.length, spots.length);
  assert.doesNotMatch(html, /Back to featured|Project index|Selected work/i);
  checkProjectDialog(html);
  checkProjectDialog(renderHomepage('?view=production#film/the-descent'));
});

test('an unfeatured film link opens its production notes and full index in Option B', () => {
  const html = renderHomepage('?view=edit#film/the-descent');
  assert.match(html, /aria-controls="lineup"[^>]*>Back to featured/);
  const links = [...html.matchAll(/href="(#film\/[^"]+)"/g)].map(m => m[1]);
  assert.equal(links.length, spots.length);
  assert.equal(new Set(links).size, spots.length);
  assert.ok(links.includes('#film/the-descent'));
  checkProjectDialog(html, true);
});

test('Option B thumbnails offer three local resolutions for each project', () => {
  const html = renderHomepage('?view=edit#film/the-descent');
  const cards = html.match(/<img\b[^>]*class="edit-image"[^>]*>/g);
  assert.equal(cards?.length, spots.length);
  for (const { still } of spots) {
    const base = 'stills/cards/' + still + '-';
    const image = cards.find(tag => tag.includes('src="/' + base + '800.webp"'));
    assert.ok(image, still);
    assert.match(image, /loading="lazy"/);
    assert.match(image, /sizes="[^"]+"/);
    const choices = image.match(/srcset="([^"]+)"/i)?.[1];
    for (const width of [480, 800, 1200]) {
      const file = base + width + '.webp';
      asset(file);
      assert.ok(choices?.includes('/' + file + ' ' + width + 'w'), file);
    }
  }
});

test('old preview links cannot bring back the mirrored hero', () => {
  for (const mode of ['mirror', 'fit']) {
    const html = renderHomepage('?reel=' + mode);
    assert.doesNotMatch(html, /data-reel="mirror"|<canvas\b|class="reflection"/);
  }
});

test('the homepage features two static case studies with logos above the headlines', () => {
  const stories = renderHomepage().match(/<section\b[^>]*id="stories"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(stories);
  assert.equal(stories.match(/<article\b/g)?.length, 2);
  assert.doesNotMatch(stories, /<button\b|See the final frame|Back to the set|\/stills\/(?:suds|luma)\.webp/i);
  for (const id of ['good-boy', 'luma']) {
    asset('stills/' + id + '-set.webp');
    asset('clients/' + id + '.svg');
    const story = stories.split('aria-labelledby="' + id + '-title"')[1]?.split('</article>')[0];
    assert.ok(story, id);
    assert.ok(story.includes('/stills/' + id + '-set.webp'));
    const logo = story.indexOf('/clients/' + id + '.svg');
    assert.ok(logo >= 0 && logo < story.indexOf('<h2'), id);
  }
});

test('the work grid reserves the reel footage and case study projects for their own sections', () => {
  const reelStills = ['coast', 'portrait', 'drive', 'waves', 'parade', 'rooftop'];
  const storyStills = ['suds', 'good-boy-set', 'luma', 'luma-set'];
  for (const spot of spots) {
    assert.ok(!reelStills.includes(spot.still), spot.still);
    assert.ok(!storyStills.includes(spot.still), spot.still);
    assert.doesNotMatch(spot.brand, /^(Good Boy|Luma)$/i);
    assert.doesNotMatch(spot.mark, /^(good-boy|luma)\.svg$/);
  }
});

test('the homepage shows all twelve linked projects with small local marks and no gallery heading or paging', () => {
  const work = renderHomepage().match(/<section\b[^>]*id="work"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(work);
  assert.doesNotMatch(work, /<h[1-6]\b|<dialog\b|<button\b|Project sets|Selected work|All 12 projects/i);
  const tiles = [...work.matchAll(/<a\b[^>]*href="(#film\/[^"]+)"[^>]*>(.*?)<\/a>/gs)];
  assert.equal(spots.length, 12);
  assert.equal(tiles.length, spots.length);
  assert.equal(new Set(tiles.map(tile => tile[1])).size, spots.length);
  for (const field of ['title','alt','still','brand','mark']) {
    assert.equal(new Set(spots.map(spot => spot[field])).size, 12);
    assert.ok(spots.every(spot => spot[field].length > 1));
  }
  for (const spot of spots) {
    asset('stills/' + spot.still + '.webp');
    asset('clients/' + spot.mark);
    assert.ok(spot.width <= 30 && spot.width > 0);
    const tile = tiles.find(([, , body]) => body.includes('/clients/' + spot.mark));
    assert.ok(tile, spot.brand);
    assert.match(tile[0], /aria-haspopup="dialog"/);
    assert.ok(tile[0].includes(spot.title), spot.title);
    assert.ok(tile[2].includes(spot.alt), spot.alt);
    assert.equal(tile[2].replace(/<[^>]+>/g, '').trim(), '', 'No visible text on ' + spot.brand);
  }
  assert.equal(services.length, 4);
  asset('stills/company.webp');
});

test('homepage uses the supplied web project and company voice', () => {
  const html = read(files + '/index.html');
  const js = read(files + html.match(/<script[^>]+src="([^"]+)"/)[1]);
  assert.ok(html.includes('https://use.typekit.net/ism4trt.css'));
  assert.ok(js.includes('Send us a message'));
  assert.doesNotMatch(js, /Chris\b|Preview message|#clients/);
});

test('the identity board and motion studies ship with local artwork and styles', () => {
  const board = read(files + '/identity/index.html');
  const demos = read(files + '/scroll/index.html');
  const styles = read(files + '/scroll/cues.css');
  for (const name of ['Exposure','Marquee','Scope','Beam','Splice','Parallax','Prism','Iris','Open']) {
    assert.ok(board.includes(name));
    const vector = read(files + '/identity/' + name.toLowerCase() + '.svg');
    assert.match(vector, /<title[^>]*>Creative Productions/);
    assert.doesNotMatch(vector, /<(text|image)\b/);
  }
  asset('identity/creative-productions.png');
  asset('identity/scope-studies.png');
  for (const cue of ['line','cascade','wheel','orbit','trail','fold']) {
    assert.ok(demos.includes('["' + cue + '"'));
    assert.ok(styles.includes('[data-cue="' + cue + '"]'));
  }
});

test('all three offline entries select the intended homepage and include local fonts, code and responsive media', () => {
  for (const name of ['Creative Productions.html', 'Creative Productions - Option B.html', 'Creative Productions - Production.html']) {
    const html = read(name);
    const home = html.match(/<html\b[^>]*data-home="([^"]+)"/)?.[1];
    assert.equal(home === 'edit', name.includes('Option B'));
    assert.equal(home === 'production', name.endsWith(' - Production.html'));
    assert.equal(html.match(/data:font\/woff2/g)?.length, 5);
    assert.match(html, /@keyframes cue-draw/);
    assert.doesNotMatch(html, /<script[^>]+src=|href="\/|url\(\/assets\//);
    for (const path of ['reel-portrait.mp4','reel-landscape.mp4','reel-small.mp4','identity/','clients/','stills/','stills/cards/']) {
      assert.ok(html.includes('./dist/client/' + path), path);
      asset(path);
    }
  }
  assert.match(renderHomepage('', { home: 'edit' }), /<main class="edit">/);
  assert.match(renderHomepage('', { home: 'production' }), /<main class="production">/);
});

test('the production alternative goes straight to an inquiry and keeps the sample stories off the page', () => {
  const html = renderHomepage('?view=production');
  assert.match(html, /Let’s make <span>your next spot\.<\/span>/);
  assert.equal(html.match(/<section\b/g)?.length, 7);
  assert.equal(html.match(/href="#film\//g)?.length, spots.length);
  assert.equal(html.match(/href="#bid">Request a bid/g)?.length, 2);
  assert.ok(html.indexOf('Request a bid') < html.indexOf('id="work"'));
  assert.doesNotMatch(html, /<details|<summary|#questions|FAQ|accordion/i);
  assert.match(html, /A rough brief is enough to start/);
  assert.match(html, /Full production/);
  assert.match(html, /The brief/);
  assert.doesNotMatch(html, /Eyes on the duck|The splash test|#stories|testimonial|quarterback/i);
  for (const page of [html, renderHomepage('?view=production&work=off')]) {
    for (const [, id] of page.matchAll(/href="#([^"/]+)"/g)) assert.ok(page.includes('id="' + id + '"'), id);
  }
  assert.doesNotMatch(renderHomepage('?view=production&work=off'), /#film\/|href="#work"/);
});

test('both current pages disclose the preview before any draft is made and require only three fields', () => {
  for (const query of ['', '?view=production']) {
    const html = renderHomepage(query);
    assert.match(html, /id="bid" tabindex="-1"/i);
    assert.match(html, /<form[^>]*aria-describedby="preview-note"/);
    assert.match(html, /id="preview-note">[^<]*draft only/);
    assert.equal(html.match(/<(?:textarea|input)\b/g)?.length, 3);
    assert.equal(html.match(/required=""/g)?.length, 3);
  }
});
