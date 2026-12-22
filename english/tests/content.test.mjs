// Every level file must be complete and pass checkCourse. Run: node --test "english/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pure, course, levelPath } from './load.mjs';

const { checkCourse } = pure(['checkCourse']);
const UNITS = {
  beginner: [['hello', 'numbers', 'drink', 'food', 'pay'], ['clothes', 'guests', 'classmates', 'jobs', 'home']],
  intermediate: [['airport', 'hotel', 'directions', 'transport', 'wrong'], ['hobbies', 'weekend', 'plans', 'cooking', 'advice']],
  advanced: [['interview', 'manager', 'phone', 'customer', 'email'], ['opinion', 'agree', 'news', 'countries', 'lifestory']]
};
const LV = { beginner: [1, 2], intermediate: [2, 3], advanced: [3, 4] };
const CODE = { beginner: 'b', intermediate: 'i', advanced: 'a' };

for (const id of Object.keys(UNITS)) {
  test(`${id} is complete and valid`, { skip: !existsSync(levelPath(id)) && `${id}.js not written yet` }, () => {
    const c = course(id);
    assert.ok(c, `${id}.js sets globalThis.STEPS.${id}`);
    assert.equal(c.code, CODE[id]);
    assert.deepEqual(checkCourse(c), []);
    assert.equal(c.sections.length, 2);
    assert.deepEqual(c.sections.map(s => s.units.map(u => u.id)), UNITS[id]);
    assert.deepEqual(c.sections.map(s => s.lv), LV[id]);
  });
}
