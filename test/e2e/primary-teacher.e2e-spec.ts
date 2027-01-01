import { Types } from 'mongoose';
import { API, bearer, createApp, E2EContext, seedWorld } from './helpers';
import { PRIMARY_TEACHER_WORKBOOK } from '../../src/course-workbook/course-workbook.pages';
import { CourseService } from '../../src/course/course.service';

const KEY = 'primary-teacher';
const mp3 = (n = 4000) => Buffer.concat([Buffer.from('ID3'), Buffer.alloc(n, 7)]);

describe('Becoming a Primary Teacher: course, workbook and quiz-only certificate', () => {
  let ctx: E2EContext;
  let w: Awaited<ReturnType<typeof seedWorld>>;
  const as = (token: string) => ({
    get: (p: string) => ctx.http().get(`${API}/${p}`).set(bearer(token)),
    post: (p: string, b: object = {}) => ctx.http().post(`${API}/${p}`).set(bearer(token)).send(b),
    put: (p: string, b: object = {}) => ctx.http().put(`${API}/${p}`).set(bearer(token)).send(b),
  });
  const adm = () => as(w.admin);
  const mA = () => as(w.A.token);
  const mB = () => as(w.B.token);
  const markHeard = async (userId: string, codes?: string[]) => {
    const c = await ctx.db.collection('courses').findOne({ key: KEY });
    const lessons = await ctx.db.collection('courselessons').find({ course: c!._id, ...(codes && { code: { $in: codes } }) }).toArray();
    const user = new Types.ObjectId(userId);
    await ctx.db.collection('lessonprogresses').deleteMany({ course: c!._id, user, lesson: { $in: lessons.map((l) => l._id) } });
    await ctx.db.collection('lessonprogresses').insertMany(lessons.map((l) => ({
      course: c!._id, lesson: l._id, user, heard: [[0, l.durationSec]], heardSec: l.durationSec, percent: 100,
      completed: true, completedAt: new Date(), lastPosition: 0, listenSec: l.durationSec, lastBeatAt: new Date(),
    })));
  };

  beforeAll(async () => {
    ctx = await createApp('primaryteacher');
    w = await seedWorld(ctx);
    await adm().get(`course/${KEY}`); // seeds the course
  });
  afterAll(async () => ctx.close());

  it('is seeded hidden, with 32 lessons in 7 modules, 5 questions and no reflection', async () => {
    const c = await ctx.db.collection('courses').findOne({ key: KEY });
    expect(c).toMatchObject({
      title: 'Becoming a Primary Teacher', audience: 'murabbi', published: false, trainer: 'Atiq ur Rehman Ayubi',
      badge: 'Certified Primary Teacher', reflectionPrompt: '', passingScore: 70,
    });
    expect(c!.questions).toHaveLength(5);
    const lessons = await ctx.db.collection('courselessons').find({ course: c!._id }).sort({ order: 1 }).toArray();
    expect(lessons).toHaveLength(32);
    expect(lessons[0]).toMatchObject({ code: 'PT1-01', topic: '1.1' });
    expect(await ctx.db.collection('coursesections').countDocuments({ course: c!._id })).toBe(7);
    const codes = new Set(lessons.map((l) => l.code));
    for (const q of c!.questions) expect(codes.has(q.sourceLesson)).toBe(true);
    for (const p of PRIMARY_TEACHER_WORKBOOK) expect(codes.has(p.lessonCode)).toBe(true);
    // The quiz comes after the lessons, so no lesson gives its answers away; trainer notes stay out of the transcript.
    const spoken = JSON.stringify(lessons.map((l) => l.transcript));
    expect(spoken).not.toMatch(/صحیح جوابات/);
    expect(spoken).not.toMatch(/Trainer note/);
    expect(lessons.find((l) => l.code === 'PT2-01')!.transcript[0]).toMatchObject({ k: 'ar' });
  });

  it('the workbook needs the murabbi role and a training that has one', async () => {
    expect((await adm().get(`course-workbook/${KEY}`)).status).toBe(403);
    expect((await mA().get('course-workbook/asaas-tier1')).status).toBe(404);
  });

  it('shows 12 closed pages before the training is joined and heard', async () => {
    const r = await mA().get(`course-workbook/${KEY}`);
    expect(r.status).toBe(200);
    expect(r.body.data).toMatchObject({ assigned: false, progress: { done: 0, total: 12 } });
    expect(r.body.data.pages.map((p: any) => p.key)).toEqual(PRIMARY_TEACHER_WORKBOOK.map((p) => p.key));
    expect(r.body.data.pages.every((p: any) => !p.open && p.lesson?.code === p.lessonCode)).toBe(true);
    expect((await mA().put(`course-workbook/${KEY}/pages/why`, { answers: { why: 'Amanah' } })).status).toBe(403);
  });

  it('opens a page after its lesson, saves drafts and validates choices', async () => {
    expect((await adm().post(`course/${KEY}/assign`, { userIds: [w.A.id, w.B.id] })).status).toBe(201);
    await markHeard(w.A.id, ['PT1-03', 'PT3-06']);

    const why = await mA().put(`course-workbook/${KEY}/pages/why`, { answers: { why: 'Yeh ek Amanah hai.', extra: 'ignored' } });
    expect(why.status).toBe(200);
    expect(why.body.data.done).toBe(true);
    expect((await mA().put(`course-workbook/${KEY}/pages/acrostic`, { answers: {} })).status).toBe(403);

    const bad = await mA().put(`course-workbook/${KEY}/pages/audit`, { answers: { talim: '9' } });
    expect(bad.status).toBe(400);
    const draft = await mA().put(`course-workbook/${KEY}/pages/audit`, { answers: { talim: '4', tarbiyah: '3' } });
    expect(draft.body.data.done).toBe(false);
    const full = await mA().put(`course-workbook/${KEY}/pages/audit`, {
      answers: { talim: '4', tarbiyah: '3', care: '5', abilities: '2', strongest: 'Care', ignored: 'Abilities', step: 'Har bachay ka naam le kar salam' },
    });
    expect(full.body.data.done).toBe(true);
    expect((await mA().put(`course-workbook/${KEY}/pages/nope`, { answers: {} })).status).toBe(404);

    const d = (await mA().get(`course-workbook/${KEY}`)).body.data;
    expect(d).toMatchObject({ assigned: true, progress: { done: 2, total: 12 } });
    const page = d.pages.find((p: any) => p.key === 'why');
    expect(page).toMatchObject({ open: true, done: true, answers: { why: 'Yeh ek Amanah hai.' } });
    expect(page.answers.extra).toBeUndefined();
  });

  it('is private: another murabbi sees only their own (empty) pages', async () => {
    const d = (await mB().get(`course-workbook/${KEY}`)).body.data;
    expect(d.progress.done).toBe(0);
    expect(d.pages.every((p: any) => Object.keys(p.answers).length === 0)).toBe(true);
  });

  it('certifies on the quiz alone: 3 of 5 fails, 4 of 5 passes', async () => {
    await markHeard(w.A.id);
    const fail = await mA().post(`course/${KEY}/assessment`, { answers: [1, 2, 1, 1, 1] });
    expect(fail.body.data).toMatchObject({ passed: false, correct: 3, certificate: null });
    const pass = await mA().post(`course/${KEY}/assessment`, { answers: [1, 2, 1, 0, 0] });
    expect(pass.body.data).toMatchObject({ passed: true, correct: 4 });
    expect(pass.body.data.certificate).toBeTruthy();
    const a = await ctx.db.collection('courseassignments').findOne({ user: new Types.ObjectId(w.A.id) , course: (await ctx.db.collection('courses').findOne({ key: KEY }))!._id });
    expect(a!.certifiedAt).toBeTruthy();
  });

  it('matches audio named by slide ("Slide-12.mp3"); the quiz slide has no lesson', async () => {
    const c = await ctx.db.collection('courses').findOne({ key: KEY });
    // A course seeded before lessons kept their slide gets it back from the content file.
    await ctx.db.collection('courselessons').updateMany({ course: c!._id }, { $set: { slide: null } });
    await ctx.app.get(CourseService).onModuleInit();
    expect(await ctx.db.collection('courselessons').countDocuments({ course: c!._id, slide: null })).toBe(0);
    expect(await ctx.db.collection('courselessons').findOne({ course: c!._id, slide: 32 })).toMatchObject({ code: 'PT7-01' });

    const req = ctx.http().post(`${API}/course/${KEY}/audio`).set(bearer(w.admin));
    for (const f of ['Slide-01.mp3', 'slide 12.mp3', 'Slide-31.mp3', 'Slide-33.mp3']) req.attach('files', mp3(), f);
    const r = await req;
    expect(r.status).toBe(201);
    expect(r.body.data.matched).toEqual(['PT1-01', 'PT3-01', 'PT7-02']);
    expect(r.body.data.unmatched).toEqual(['Slide-31.mp3']);
    expect(r.body.data.missing).toHaveLength(29);
  });
});
