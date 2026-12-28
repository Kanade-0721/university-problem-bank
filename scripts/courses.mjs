import {readFileSync} from 'node:fs';

const json = file => JSON.parse(readFileSync(new URL('../data/' + file + '.json', import.meta.url),'utf8'));

export function courses() {
  const course = json('discrete/course');
  const sources = json('discrete/sources');
  course.questions = course.units.flatMap(unit => json('discrete/' + unit.id).map(question => {
    const {ref, location, ...q} = question;
    if (!sources[ref]) throw new Error(q.id + ' 缺少来源 ' + ref);
    const {university,source,sourceUrl} = sources[ref];
    return {...q, unitId:unit.id, university, source: [source,location].filter(Boolean).join(' · '), sourceUrl};
  }));
  return [course,json('mechanics')];
}
