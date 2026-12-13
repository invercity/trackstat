import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { determineSportRank } from './ua-ranks';

describe('determineSportRank', () => {
  it('determines elite ranks for Men 100m properly', () => {
    // 10.25 <= 10.27 -> MSMK (МСМК)
    assert.equal(determineSportRank('M', '100 м', 10.25, 'electronic'), 'МСМК');
    // 10.65 <= 10.70 -> MS (МС)
    assert.equal(determineSportRank('M', '100 м', 10.65, 'electronic'), 'МС');
    // 10.95 (electronic: 10.95 - 0.24 = 10.71 <= 10.8) -> KMS (КМС)
    assert.equal(determineSportRank('M', '100 м', 10.95, 'electronic'), 'КМС');
  });

  it('determines ranks for field events (higher value is better)', () => {
    // Men Long Jump (MSMK: 8.00, MS: 7.75, KMS: 7.30, I: 6.90, III: 5.80)
    assert.equal(determineSportRank('M', 'Стрибки у довжину', 8.05), 'МСМК');
    assert.equal(determineSportRank('M', 'Стрибки у довжину', 7.80), 'МС');
    assert.equal(determineSportRank('M', 'Стрибки у довжину', 7.40), 'КМС');
    assert.equal(determineSportRank('M', 'Стрибки у довжину', 7.00), 'І');
    assert.equal(determineSportRank('M', 'Стрибки у довжину', 5.90), 'ІІІ');
  });

  it('determines ranks for Women events', () => {
    // Women 100m (MSMK: 11.30a, MS: 11.80a, KMS: 12.0)
    assert.equal(determineSportRank('F', '100 м', 11.30, 'electronic'), 'МСМК');
    assert.equal(determineSportRank('F', '100 м', 11.75, 'electronic'), 'МС');
  });

  it('determines ranks for 60m indoor and additional disciplines from Normatyvy-2023', () => {
    // Men 60m: MSMK 6.65a, MS 6.80a, KMS 6.7 (6.94a), I 7.0 (7.24a), II 7.4 (7.64a)
    assert.equal(determineSportRank('M', '60 м', 6.64, 'electronic', true), 'МСМК');
    assert.equal(determineSportRank('M', '60 м', 6.78, 'electronic', true), 'МС');
    assert.equal(determineSportRank('M', '60 м', 6.90, 'electronic', true), 'КМС');
    assert.equal(determineSportRank('M', '60 м', 7.20, 'electronic', true), 'І');
    assert.equal(determineSportRank('F', '60 м', 7.85, 'electronic', true), 'І');
    assert.equal(determineSportRank('M', 'Стрибки у висоту', 1.95), 'І');
    assert.equal(determineSportRank('M', '3000 м', 535.0, 'electronic', true), 'І');
    assert.equal(determineSportRank('M', '2000 м з перешкодами', 365.0, 'electronic', true), 'І');
  });

  it('returns null if mark does not achieve minimum standard or discipline is unknown', () => {
    assert.equal(determineSportRank('M', '100 м', 20.0), null);
    assert.equal(determineSportRank('M', 'Unknown Discipline', 10.0), null);
  });
});
