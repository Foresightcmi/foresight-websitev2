import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as agentClient from '../lib/agent-reach-client.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..', '..');
const MASTER_DB = path.resolve(WEB_ROOT, '..', 'email-campaign-engine', 'master_realtor_database.json');

test('Zillow domain firewall blocks zillow.com while allowing public brokerages', () => {
  assert.equal(typeof agentClient.isZillowDomain, 'function', 'isZillowDomain must be exported');
  assert.equal(agentClient.isZillowDomain('https://www.zillow.com/profile/agent'), true);
  assert.equal(agentClient.isZillowDomain('https://premieragent.zillow.com/'), true);
  assert.equal(agentClient.isZillowDomain('https://www.compass.com/agents/erin-coker/'), false);
  assert.equal(agentClient.isZillowDomain('https://www.exprealty.com'), false);
});

test('lookupMasterRealtorByCreator enriches unmatched YouTube creator Shonnie Alridge and blocks suppressed contacts', () => {
  assert.equal(typeof agentClient.lookupMasterRealtorByCreator, 'function', 'lookupMasterRealtorByCreator must be exported');
  const unsubSet = agentClient.loadUnsubscribedSet(WEB_ROOT);
  const match = agentClient.lookupMasterRealtorByCreator(
    'New Homes In Georgia by Shonnie Alridge',
    MASTER_DB,
    unsubSet
  );
  assert.ok(match, 'Expected Shonnie Alridge to match master_realtor_database.json');
  assert.equal(match.email, 'shonnie.alridge@exprealty.com');
  assert.equal(match.first, 'Shonnie');
  assert.match(match.brokerage, /EXP Realty/i);

  const blockedUnsub = new Set([...unsubSet, 'shonnie.alridge@exprealty.com']);
  assert.equal(
    agentClient.lookupMasterRealtorByCreator('New Homes In Georgia by Shonnie Alridge', MASTER_DB, blockedUnsub),
    null,
    'Unsubscribed contacts must return null'
  );
  assert.equal(
    agentClient.lookupMasterRealtorByCreator('Amy Fuchs Ansley Real Estate', MASTER_DB, unsubSet),
    null,
    'Suppressed entities must return null'
  );
});

test('verifyRecord checks MX, SPF, and DMARC policy fields', async () => {
  const res = await agentClient.verifyRecord({
    sourceUrl: 'https://www.fhinspectionsatl.com',
    email: 'shonnie.alridge@exprealty.com'
  });
  assert.equal(res.mxOk, true);
  assert.equal(typeof res.spfOk, 'boolean');
  assert.equal(typeof res.dmarcOk, 'boolean');
  assert.equal(res.verified, true);
});

test('sync-email-campaign-bridge enforces isSuppressedEntity and buyerTeamSpecialists segment', () => {
  const bridgeSrc = fs.readFileSync(path.join(WEB_ROOT, 'scripts', 'sync-email-campaign-bridge.mjs'), 'utf8');
  assert.match(bridgeSrc, /isSuppressedEntity/, 'Bridge must import and enforce isSuppressedEntity');
  assert.match(bridgeSrc, /buyerTeamSpecialists/, 'Bridge must ingest buyerTeamSpecialists without forcing is_new_construction: true');
  const omniSrc = fs.readFileSync(path.join(WEB_ROOT, 'scripts', 'agent-reach-omni-radar.mjs'), 'utf8');
  assert.ok(!/site:zillow\.com/i.test(omniSrc), 'Omni-radar must never scrape site:zillow.com');
  assert.match(omniSrc, /buyerTeamSpecialists/, 'Omni-radar must populate buyerTeamSpecialists');
});
