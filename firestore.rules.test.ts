import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import fs from 'fs';
import { serverTimestamp } from 'firebase/firestore';

describe('Tenx - 9x Security Rules Red Team Suite', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'charged-kayak-ng33w',
      firestore: {
        rules: fs.readFileSync('firestore.rules', 'utf8'),
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  test('1. Unauthenticated user cannot tamper with siteSettings', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(anonDb.collection('siteSettings').doc('main').set({ brand_name: 'Hacked' }));
  });

  test('2. Non-admin signed-in user cannot update siteSettings', async () => {
    const userDb = testEnv.authenticatedContext('user_1', { email: 'user@example.com', email_verified: true }).firestore();
    await assertFails(userDb.collection('siteSettings').doc('main').set({ brand_name: 'Hacked' }));
  });

  test('3. Unverified admin email spoof is denied', async () => {
    const spoofDb = testEnv.authenticatedContext('spoof_1', { email: 'mahimkhanvpro@gmail.com', email_verified: false }).firestore();
    await assertFails(spoofDb.collection('siteSettings').doc('main').set({ brand_name: 'Spoofed' }));
  });

  test('4. Shadow field injection on complaint is denied', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      anonDb.collection('complaints').doc('comp_1').set({
        reporter_name: 'Test User',
        reporter_phone: '8801700000000',
        message: 'Testing shadow field injection',
        status: 'pending',
        created_at: serverTimestamp(),
        isAdmin: true,
      })
    );
  });

  test('5. Public cannot read PII complaints collection', async () => {
    const userDb = testEnv.authenticatedContext('user_1', { email: 'user@example.com', email_verified: true }).firestore();
    await assertFails(userDb.collection('complaints').get());
  });

  test('6. Public cannot read PII quizEntries collection', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(anonDb.collection('quizEntries').get());
  });

  test('7. Orphaned quiz entry referencing fake quiz_id is denied', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      anonDb.collection('quizEntries').doc('entry_1').set({
        quiz_id: 'non_existent_quiz',
        participant_name: 'Runner',
        participant_phone: '8801700000000',
        selected_option: 'a',
        is_correct: false,
        created_at: serverTimestamp(),
      })
    );
  });

  test('8. Public cannot create resolved complaint', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      anonDb.collection('complaints').doc('comp_2').set({
        reporter_name: 'Test User',
        reporter_phone: '8801700000000',
        message: 'Attempting status spoof',
        status: 'resolved',
        created_at: serverTimestamp(),
      })
    );
  });

  test('9. Non-admin cannot self-escalate into admins collection', async () => {
    const userDb = testEnv.authenticatedContext('hacker_uid', { email: 'hacker@example.com', email_verified: true }).firestore();
    await assertFails(
      userDb.collection('admins').doc('hacker_uid').set({
        email: 'hacker@example.com',
        added_at: serverTimestamp(),
      })
    );
  });

  test('10. Verified primary admin can write valid siteSettings', async () => {
    const adminDb = testEnv.authenticatedContext('admin_uid', { email: 'mahimkhanvpro@gmail.com', email_verified: true }).firestore();
    await assertSucceeds(
      adminDb.collection('siteSettings').doc('main').set({
        brand_name: 'Tenx - 9x',
        logo_url: null,
        hero_banner_url: null,
        theme_preset: 'gold',
        admin_label: 'Admin: Emran Khan',
        ticker_text: 'Notice',
        hero_title: 'Title',
        hero_subtitle: 'Subtitle',
        search_placeholder: 'Search here..',
        tab_master_label: 'মাস্টার এজেন্ট',
        tab_super_label: 'সুপার এজেন্ট',
        tab_admin_label: 'এডমিন ও সাব-এডমিন',
        customer_service_title: 'কাস্টমার সার্ভিস',
        customer_service_body: 'Body',
        customer_service_btn_text: 'কাস্টমার সার্ভিস',
        customer_service_btn_url: 'https://wa.me/8801700000000',
        complaint_title: 'অভিযোগ',
        complaint_body: 'Body',
        complaint_btn_text: 'অভিযোগ করুন',
        complaint_btn_url: 'https://wa.me/8801700000001',
        social_heading: 'Heading',
        social_subheading: 'Subheading',
        social_body: 'Body',
        footer_links_heading: 'Links:',
        footer_safety_note: 'Note',
        floating_whatsapp_number: '8801700000000',
        floating_whatsapp_message: 'Hello',
        updated_at: serverTimestamp(),
      })
    );
  });
});
