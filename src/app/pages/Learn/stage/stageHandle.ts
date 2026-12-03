import { Lesson, LessonStep } from "../model/learnTypes";

/** Imperative controls every stage renderer (2D or 3D) exposes to the player. */
export type StageHandle = {
  replay: () => void;
  setPaused: (paused: boolean) => void;
};

export type StageProps = {
  lesson: Lesson;
  step: LessonStep;
  stepIndex: number;
  paused: boolean;
};
