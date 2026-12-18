import test from 'node:test';
import assert from 'node:assert/strict';
import { scanPostDraft } from './piiScanner';
import {
  validateAcademicEmail,
  hashCampusEmail,
  generateAnonymousHandle,
} from './campusAuth';
import { filterAndSortPosts, computeEmployerStats } from './aggregation';
import { SEED_STATE } from '../data/seedData';

test('piiScanner detects phones, emails, handles, and manager names and redacts cleanly', () => {
  const result = scanPostDraft(
    'Manager Sarah shorted shifts',
    'Call 555-234-5678 or email sarah.miller@cafe.com or DM @sarah_shift',
    ['Strada Roast & Espresso', 'Near North Gate'],
  );

  assert.equal(result.hasPII, true);
  assert.ok(result.findings.some((f) => f.type === 'phone'));
  assert.ok(result.findings.some((f) => f.type === 'email'));
  assert.ok(result.findings.some((f) => f.type === 'handle'));
  assert.ok(result.findings.some((f) => f.type === 'personal_name'));
  assert.equal(result.redactedTitle.includes('Sarah'), false);
  assert.equal(result.redactedBody.includes('555-234-5678'), false);
  assert.equal(result.redactedBody.includes('sarah.miller@cafe.com'), false);
  assert.ok(result.redactedBody.includes('[REDACTED]'));
});

test('piiScanner does not flag clean reviews or selected employer names', () => {
  const result = scanPostDraft(
    'Direct deposit arrives every Wednesday',
    'Doe Library Circulation Desk near Central Quad lets you study during closing hours at $19/hr.',
    ['Doe Library Circulation Desk', 'Central Quad'],
  );

  assert.equal(result.hasPII, false);
  assert.equal(result.findings.length, 0);
});

test('campusAuth validates .edu and .ac.in emails and rejects personal domains', () => {
  const edu = validateAcademicEmail('maya@utexas.edu');
  assert.equal(edu.valid, true);
  assert.equal(edu.inferredCampus, 'UT Austin');

  const acIn = validateAcademicEmail('rohan@iitb.ac.in');
  assert.equal(acIn.valid, true);
  assert.equal(acIn.inferredCampus, 'IIT Bombay');

  const gmail = validateAcademicEmail('student@gmail.com');
  assert.equal(gmail.valid, false);
});

test('campusAuth produces deterministic decoupled hashes and distinct anonymous handles', () => {
  const h1 = hashCampusEmail('Alex@Berkeley.edu');
  const h2 = hashCampusEmail('alex@berkeley.edu');
  const h3 = hashCampusEmail('other@berkeley.edu');

  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(h1.length, 64);

  const first = generateAnonymousHandle();
  const second = generateAnonymousHandle(first);
  assert.notEqual(first, second);
  assert.match(first, /^[A-Za-z]+_\d{2,3}$/);
});

test('aggregation filters by category/search and sorts by confirmations & upvotes', () => {
  const cafePosts = filterAndSortPosts(SEED_STATE.posts, SEED_STATE.employers, {
    category: 'Cafe / Food',
    sort: 'confirmed',
    searchQuery: '',
  });
  assert.equal(cafePosts.length, 2);
  assert.ok(cafePosts[0].confirmations >= cafePosts[1].confirmations);

  const byUpvotes = filterAndSortPosts(SEED_STATE.posts, SEED_STATE.employers, {
    category: 'All',
    sort: 'upvoted',
    searchQuery: '',
  });
  assert.ok(byUpvotes[0].upvotes >= byUpvotes[1].upvotes);

  const searched = filterAndSortPosts(SEED_STATE.posts, SEED_STATE.employers, {
    category: 'All',
    sort: 'recent',
    searchQuery: 'oat lattes',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'post-6');
});

test('computeEmployerStats aggregates reviews, average pay, on-time %, and vibe dynamically', () => {
  const library = SEED_STATE.employers.find((e) => e.id === 'emp-library')!;
  const stats = computeEmployerStats(library, SEED_STATE.posts);

  assert.equal(stats.totalReviews, 2);
  assert.equal(stats.onTimePayPct, 100);
  assert.equal(stats.mostCommonVibe, 'Chill');
  assert.equal(stats.avgHourlyPay, 19.38);

  const cafe = SEED_STATE.employers.find((e) => e.id === 'emp-cafe')!;
  const cafeStats = computeEmployerStats(cafe, SEED_STATE.posts);
  assert.equal(cafeStats.totalReviews, 2);
  assert.equal(cafeStats.onTimePayPct, 50);
  assert.equal(cafeStats.avgHourlyPay, 17.25);
});
