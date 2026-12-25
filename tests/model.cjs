const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname + '/../model.js','utf8');
const generate = vm.runInNewContext(source+'\nmodelQuestions');
for(const subject of ['Mathematics','Physics']){
  for(const marks of [20,30,40]){
    for(let i=0;i<100;i++){
      const sections=generate(subject,marks);
      const questions=sections.flat();
      assert.equal(questions.reduce((sum,q)=>sum+q.marks,0),marks);
      assert.equal(new Set(questions.map(q=>q.question)).size,marks*2/5);
      for(const q of questions){
        assert.ok(q.answer && q.subject===subject);
        if(q.type==='mcq'){
          assert.equal(new Set(q.options).size,4);
          assert.equal(q.options[q.answer.charCodeAt(0)-65],q.answer.slice(3));
        }
      }
    }
  }
}
console.log('600 generated papers passed');
