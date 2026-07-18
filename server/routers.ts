import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { fetchAppointmentPids } from "./appointmentApi";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  appointment: router({
    fetchPids: publicProcedure
      .input(
        z.object({
          appointmentId: z.string().trim().min(1).max(80),
        }),
      )
      .mutation(({ input }) => fetchAppointmentPids(input.appointmentId)),
  }),
});

export type AppRouter = typeof appRouter;
