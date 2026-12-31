import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Course, CourseAssignment, CourseAssignmentDocument, CourseDocument, CourseLesson, CourseLessonDocument,
  LessonProgress, LessonProgressDocument,
} from '../course/course.schema';
import { CourseWorkbookEntry, CourseWorkbookEntryDocument } from './course-workbook.schema';
import { WORKBOOKS, WorkbookPage } from './course-workbook.pages';

const MAX_ANSWER = 2000;

/** A page is written once every required box has an answer. */
function isDone(page: WorkbookPage, answers: Record<string, string>) {
  return page.fields.filter((f) => !f.optional).every((f) => !!answers[f.key]?.trim());
}

/**
 * Training workbooks: the written activities of a training's workbook, as
 * pages that open once their lesson has been heard. Each murabbi reads and
 * writes only their own; nobody else sees the answers.
 */
@Injectable()
export class CourseWorkbookService {
  constructor(
    @InjectModel(CourseWorkbookEntry.name) private readonly entryModel:      Model<CourseWorkbookEntryDocument>,
    @InjectModel(Course.name)              private readonly courseModel:     Model<CourseDocument>,
    @InjectModel(CourseLesson.name)        private readonly lessonModel:     Model<CourseLessonDocument>,
    @InjectModel(CourseAssignment.name)    private readonly assignmentModel: Model<CourseAssignmentDocument>,
    @InjectModel(LessonProgress.name)      private readonly progressModel:   Model<LessonProgressDocument>,
  ) {}

  private pages(courseKey: string) {
    const pages = WORKBOOKS[courseKey];
    if (!pages) throw new NotFoundException('This training has no workbook.');
    return pages;
  }

  /** Whether this murabbi has joined the training, its workbook lessons by code, and which of them they have heard. */
  private async lessonState(userId: string, courseKey: string, pages: WorkbookPage[]) {
    const course = await this.courseModel.findOne({ key: courseKey }).select('_id').lean();
    const byCode = new Map<string, { _id: Types.ObjectId; title: string }>();
    if (!course) return { assigned: false, byCode, heard: new Set<string>() };
    const uid = new Types.ObjectId(userId);
    const [assigned, lessons, done] = await Promise.all([
      this.assignmentModel.exists({ course: course._id, user: uid }),
      this.lessonModel.find({ course: course._id, code: { $in: pages.map((p) => p.lessonCode) } }).select('code title').lean(),
      this.progressModel.find({ course: course._id, user: uid, completed: true }).select('lesson').lean(),
    ]);
    const doneIds = new Set(done.map((d) => String(d.lesson)));
    for (const l of lessons) byCode.set(l.code, { _id: l._id, title: l.title });
    const heard = new Set(lessons.filter((l) => doneIds.has(String(l._id))).map((l) => l.code));
    return { assigned: !!assigned, byCode, heard };
  }

  async workbook(userId: string, courseKey: string) {
    const all = this.pages(courseKey);
    const { assigned, byCode, heard } = await this.lessonState(userId, courseKey, all);
    const entries = await this.entryModel.find({ user: new Types.ObjectId(userId), course: courseKey }).lean();
    const pages = all.map((p) => {
      const e = entries.find((x) => x.page === p.key);
      const lesson = byCode.get(p.lessonCode);
      return {
        ...p,
        lesson: lesson ? { _id: lesson._id, code: p.lessonCode, title: lesson.title } : null,
        open: heard.has(p.lessonCode),
        answers: e?.answers ?? {},
        done: !!e?.done,
        updatedAt: (e as any)?.updatedAt ?? null,
      };
    });
    return { course: courseKey, assigned, pages, progress: { done: pages.filter((p) => p.done).length, total: pages.length } };
  }

  async save(userId: string, courseKey: string, pageKey: string, raw: Record<string, unknown>) {
    const all = this.pages(courseKey);
    const page = all.find((p) => p.key === pageKey);
    if (!page) throw new NotFoundException('Workbook page not found.');
    const { heard } = await this.lessonState(userId, courseKey, all);
    if (!heard.has(page.lessonCode)) throw new ForbiddenException('Listen to the lesson first; this page opens after it.');
    const answers: Record<string, string> = {};
    for (const f of page.fields) {
      const v = raw?.[f.key];
      if (typeof v !== 'string' || !v.trim()) continue;
      if (f.kind === 'choice') {
        if (!f.options?.some((o) => o.value === v)) throw new BadRequestException(`“${f.labelEn}”: choose one of the options.`);
        answers[f.key] = v;
      } else {
        answers[f.key] = v.slice(0, MAX_ANSWER);
      }
    }
    const done = isDone(page, answers);
    await this.entryModel.updateOne(
      { user: new Types.ObjectId(userId), course: courseKey, page: page.key },
      { $set: { answers, done } },
      { upsert: true },
    );
    return { message: done ? 'Saved. This page is complete.' : 'Saved.', done };
  }
}
