import { LESSONS } from "../data/lessons";
import type { Lesson } from "../game/types";

export class LessonSystem {
  find(id: string): Lesson | undefined {
    return LESSONS.find((lesson) => lesson.id === id);
  }
}
