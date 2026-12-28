import {writeFileSync} from 'node:fs';

export function writeReferences(course) {
  const lines = [
    '# 离散数学逐讲索引', '',
    '每一讲的课件链接打开本地 PDF。表中页码按 PDF 阅读器的页序计算。外部链接指向练习、讲义或教学资料，部分资料含答案。', '',
    '“习题改编”保留练习的核心方法，可能更换情境、参数、设问或题型。“考点拓展”由课件和所列参考材料的相关知识点编写。两类题的中文解析均为配套编写。', '',
    '上海师范大学的部分资料由交大域名托管，课程归属参照[2023 年课程概览](https://basics.sjtu.edu.cn/~yangqizhe/pdf/dm2023w/slides/DMLec0-handout-zh.pdf)、[2024 年课程概览](https://basics.sjtu.edu.cn/~yangqizhe/pdf/dm2024w/slides/DMLec0-handout.pdf)和[2025 年课程概览](https://basics.sjtu.edu.cn/~yangqizhe/pdf/dm2025w/slides/DMLec0-handout.pdf)。', ''
  ];
  for (const unit of course.units) {
    const qs = course.questions.filter(q=>q.unitId===unit.id);
    lines.push('## '+unit.code+'　'+unit.name, '',
      '[打开课件](离散数学/'+unit.pdf+') · [本讲数据](data/discrete/'+unit.id+'.json)', '',
      '| 题号 | 题型 | 题目 | 页码 | 编写方式 | 参考材料 |',
      '| --- | --- | --- | --- | --- | --- |');
    for (const q of qs) lines.push('| '+[q.id,q.type,q.title,q.page,q.origin,
      '['+q.university+' · '+q.source+']('+q.sourceUrl+')'].join(' | ')+' |');
    lines.push('');
  }
  writeFileSync('离散数学逐讲索引.md',lines.join('\n'));
}
