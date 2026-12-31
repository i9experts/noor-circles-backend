import { IsObject } from 'class-validator';

export class SaveWorkbookPageDto {
  @IsObject() answers: Record<string, unknown>;
}
