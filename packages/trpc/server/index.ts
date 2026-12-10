import { publicProcedure, router } from "./trpc";
import { formRouter } from "./routes/form/route";
import { aiRouter } from "./routes/ai/route";
import { integrationRouter } from "./routes/integration/route";
import { formService, aiService } from "./services";

export const serverRouter = router({
  form: formRouter,
  ai: aiRouter,
  integration: integrationRouter,
});

export { createContext } from "./context";
export { formService };
export type ServerRouter = typeof serverRouter;

