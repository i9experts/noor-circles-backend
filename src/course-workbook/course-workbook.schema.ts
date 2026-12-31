import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CourseWorkbookEntryDocument = CourseWorkbookEntry & Document;

/** One filled-in page of a training's workbook. Private: only the person who wrote it reads it. */
@Schema({ timestamps: true })
export class CourseWorkbookEntry {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) user: Types.ObjectId;
  /** The training's key (e.g. 'primary-teacher'). */
  @Prop({ type: String, required: true }) course: string;
  @Prop({ type: String, required: true }) page: string;
  @Prop({ type: Object, default: {} }) answers: Record<string, string>;
  @Prop({ type: Boolean, default: false }) done: boolean;
}
export const CourseWorkbookEntrySchema = SchemaFactory.createForClass(CourseWorkbookEntry);
CourseWorkbookEntrySchema.index({ user: 1, course: 1, page: 1 }, { unique: true });
