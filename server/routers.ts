import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db.js";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // 운동 기록 및 플랜 API
  workouts: router({
    records: router({
      list: protectedProcedure.query(({ ctx }) =>
        db.getUserWorkoutRecords(ctx.user.id)
      ),
      create: protectedProcedure
        .input(z.object({
          workoutName: z.string().min(1),
          sets: z.number().min(1).max(99),
          reps: z.number().min(1).max(99),
          restTime: z.number().min(30).max(999),
        }))
        .mutation(({ ctx, input }) =>
          db.createWorkoutRecord({
            userId: ctx.user.id,
            ...input,
          })
        ),
      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(({ input }) => db.deleteWorkoutRecord(input.id)),
    }),
    plans: router({
      list: protectedProcedure.query(({ ctx }) =>
        db.getUserWorkoutPlans(ctx.user.id)
      ),
      create: protectedProcedure
        .input(z.object({
          planName: z.string().min(1),
          exercises: z.string().min(1),
        }))
        .mutation(({ ctx, input }) =>
          db.createWorkoutPlan({
            userId: ctx.user.id,
            ...input,
          })
        ),
      delete: protectedProcedure
        .input(z.object({ id: z.number() }))
        .mutation(({ input }) => db.deleteWorkoutPlan(input.id)),
      get: protectedProcedure
        .input(z.object({ id: z.number() }))
        .query(({ input }) => db.getWorkoutPlan(input.id)),
    }),
  }),
});

export type AppRouter = typeof appRouter;
