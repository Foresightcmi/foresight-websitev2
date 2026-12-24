import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { classifyCloudInbound, runWatcher } from '../cloud-reply-watcher.mjs';

describe('cloud-reply-watcher classification', () => {
  it('flags warm realtor replies and fresh buyer quote emails without Re:', () => {
    const r1 = classifyCloudInbound({
      from: 'Sarah Agent <sarah@kw.com>',
      subject: 'Re: Quick question on due diligence',
      snippet: 'Yes, my buyer has availability Thursday for an inspection in Marietta.'
    });
    assert.equal(r1.category, 'WARM_REPLY');
    assert.equal(r1.urgentAlert, true);

    const r2 = classifyCloudInbound({
      from: 'Mike Buyer <mike@gmail.com>',
      subject: 'Home inspection quote',
      snippet: 'Hi Chris, we are under contract at 123 Peachtree Way and need a quote.'
    });
    assert.equal(r2.category, 'WARM_REPLY');
    assert.equal(r2.urgentAlert, true);
  });

  it('ignores HomeGauge operational, DMARC, and auto-reply messages', () => {
    assert.equal(classifyCloudInbound({
      from: 'notifications@homegauge.com',
      subject: 'Home Inspection: 100 Main St from FORESIGHT',
      snippet: 'Your report has been uploaded.'
    }).category, 'OPERATIONAL_IGNORE');

    assert.equal(classifyCloudInbound({
      from: 'dmarc@google.com',
      subject: 'Report Domain: foresightcmi.com Submitter: google.com',
      snippet: ''
    }).category, 'DMARC_IGNORE');

    assert.equal(classifyCloudInbound({
      from: 'Agent <a@example.com>',
      subject: 'Automatic reply: Out of office',
      snippet: 'I am on vacation until Monday.'
    }).category, 'AUTO_REPLY_IGNORE');
  });

  it('suppresses Apple Mail unsubscribe and hard bounces, ignores cold agency pitches', () => {
    const unsub = classifyCloudInbound({
      from: 'Agent <stopme@example.com>',
      subject: 'unsubscribe',
      snippet: 'Apple Mail sent this email to unsubscribe from this mailing list.'
    });
    assert.equal(unsub.category, 'OPT_OUT');
    assert.equal(unsub.suppressEmail, 'stopme@example.com');

    const ndr = classifyCloudInbound({
      from: 'Mail Delivery Subsystem <mailer-daemon@googlemail.com>',
      subject: 'Delivery Status Notification (Failure)',
      failedRecipientsHeader: 'deadbox@example.com',
      snippet: 'Address not found'
    });
    assert.equal(ndr.category, 'BOUNCE_NDR');
    assert.equal(ndr.suppressEmail, 'deadbox@example.com');

    const spam = classifyCloudInbound({
      from: 'Growth Team <sales@adboost.example.com>',
      subject: 'Reaching buyers on Zillow',
      snippet: 'We help inspectors get more referrals with our SEO agency.'
    });
    assert.equal(spam.category, 'COLD_PITCH_IGNORE');

    const github = classifyCloudInbound({
      from: 'GitHub <notifications@github.com>',
      subject: '[Foresightcmi/foresight-website] Run failed',
      snippet: 'You can unsubscribe from these notifications in settings.'
    });
    assert.equal(github.category, 'GENERAL_IGNORE');
    assert.equal(github.suppressEmail, undefined);

    const htmlNewsletter = classifyCloudInbound({
      from: 'Newsletter <news@randomvendor.example.com>',
      subject: 'Monthly tips',
      snippet: '<html><table style="font-family:Arial">Manage email preferences | Unsubscribe</table></html>'
    });
    assert.equal(htmlNewsletter.category, 'GENERAL_IGNORE');
  });

  it('dedups seen Message-IDs across runs and persists opt-outs without dropping existing entries', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-watcher-'));
    const statePath = path.join(tmp, 'state.json');
    const unsubPath = path.join(tmp, 'unsub.json');
    fs.writeFileSync(unsubPath, JSON.stringify(['existing@example.com']));
    const alerts = [];
    const fetchFn = async (_url, opts) => {
      alerts.push(opts);
      return new Response('ok', { status: 200 });
    };
    const msgs = [
      { dedupKey: '<m1@kw.com>', from: 'Jane <jane@kw.com>', subject: 'Inspection availability', snippet: 'Can we book Friday?' },
      { dedupKey: '<m2@ex.com>', from: 'Bob <bob@ex.com>', subject: 'unsubscribe', snippet: 'remove me' }
    ];

    const first = await runWatcher({ dryRun: false, statePath, unsubPath, messages: msgs, fetchFn });
    assert.equal(first.alertsSent, 1);
    assert.deepEqual(first.newSuppressions, ['bob@ex.com']);
    const savedUnsub = JSON.parse(fs.readFileSync(unsubPath, 'utf8'));
    assert.deepEqual(savedUnsub, ['bob@ex.com', 'existing@example.com']);

    const second = await runWatcher({ dryRun: false, statePath, unsubPath, messages: msgs, fetchFn });
    assert.equal(second.newMessages, 0);
    assert.equal(second.alertsSent, 0);
    assert.equal(alerts.length, 1);
  });
});
