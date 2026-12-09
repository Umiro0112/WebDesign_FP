import assert from 'node:assert/strict';
import fs from 'node:fs';
const {passerbyCopy,passerbyTopics,passerbyProfiles,passerbyProfile,normalizePasserby,acceptsThanks}=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('../js/passerby-data.js',import.meta.url))).toString('base64'));
assert.equal(Object.keys(passerbyCopy).length,5);
for(const words of Object.values(passerbyProfiles).flatMap(p=>Object.values(p.copy))){
  for(const key of ['topics','prompts','options','replies','chunks','answers','followReplies'])assert.equal(words[key].length,passerbyTopics.length,key);
  for(let i=0;i<3;i++){
    assert.equal(words.options[i].length,2);assert.equal(words.replies[i].length,2);
    assert.equal(normalizePasserby(words.chunks[i].join(' ')),normalizePasserby(words.answers[i]));
    assert.notEqual(normalizePasserby([...words.chunks[i]].reverse().join(' ')),normalizePasserby(words.answers[i]));
  }
  for(const answer of words.accepted)assert.ok(acceptsThanks(answer.toLocaleUpperCase()+'!!',words));
  for(const answer of ['', 'pizza', 'hello', '<script>alert(1)</script>'])assert.equal(acceptsThanks(answer,words),false);
  assert.ok(acceptsThanks(words.thanks,words));
}
assert.equal(passerbyProfile('unknown'),passerbyProfiles.guide);
assert.equal(passerbyProfiles.resident.topics.length,3);
for(const language of Object.keys(passerbyCopy)){
  assert.notEqual(passerbyProfiles.resident.copy[language].greeting,passerbyCopy[language].greeting);
  assert.ok(passerbyProfiles.resident.copy[language].bye);
  assert.notDeepEqual(passerbyProfiles.resident.copy[language].topics,passerbyCopy[language].topics);
}
assert.ok(acceptsThanks('MucHas grcias',passerbyCopy.Spanish));
assert.ok(acceptsThanks('Merci beaucou',passerbyCopy.French));
console.log('Passerby passed: two distinct NPC profiles in five languages, twelve branches, word ordering, accepted variants and typo tolerance.');
